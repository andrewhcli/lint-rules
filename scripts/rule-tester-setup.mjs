// Route RuleTester cases through node:test so each case is reported and counted on its own.
import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;
