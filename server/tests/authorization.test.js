import test from "node:test";
import assert from "node:assert/strict";
import { requireProjectRole } from "../middleware/auth.js";
function runGate(allowed, role) {
  const req={projectRole:role};
  const res={statusCode:200,body:null,status(code){this.statusCode=code;return this;},json(body){this.body=body;return this;}};
  let nextCalled=false;requireProjectRole(...allowed)(req,res,()=>{nextCalled=true;});
  return {res,nextCalled};
}
test("Owner and Admin can manage projects",()=>{for(const role of ["Owner","Admin"])assert.equal(runGate(["Owner","Admin"],role).nextCalled,true);});
test("Developer, legacy Member and Tester cannot manage memberships",()=>{for(const role of ["Developer","Member","Tester"]){const x=runGate(["Owner","Admin"],role);assert.equal(x.nextCalled,false);assert.equal(x.res.statusCode,403);}});
test("Tester can execute test cases",()=>assert.equal(runGate(["Owner","Admin","Tester"],"Tester").nextCalled,true));
test("Developer can triage bugs but cannot execute test cases",()=>{assert.equal(runGate(["Owner","Admin","Developer"],"Developer").nextCalled,true);assert.equal(runGate(["Owner","Admin","Tester"],"Developer").res.statusCode,403);});
