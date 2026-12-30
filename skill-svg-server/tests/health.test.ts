import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { api, startApp, stopApp } from "./helpers";

before(startApp);
after(stopApp);

test("the server responds", async () => {
  assert.equal((await api("GET", "/")).status, 200);
});
