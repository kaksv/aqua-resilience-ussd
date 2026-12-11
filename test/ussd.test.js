const test = require("node:test");
const assert = require("node:assert/strict");
const { handleUssd } = require("../ussd");

test("initial request opens main menu", () => {
  assert.match(handleUssd({ text: "" }), /^CON /);
  assert.match(handleUssd({ text: "" }), /Check crop planting/);
});

test("complete maize flow ends with planting guidance", () => {
  const result = handleUssd({ text: "1*1*1*1" });
  assert.match(result, /^END /);
  assert.match(result, /Maize/);
  assert.match(result, /Demo estimate only/);
});

test("invalid crop selection ends safely", () => {
  assert.match(handleUssd({ text: "1*1*9" }), /^END Invalid crop/);
});

test("water preparedness submenu works", () => {
  assert.match(handleUssd({ text: "2*3" }), /^END /);
  assert.match(handleUssd({ text: "2*3" }), /backup source/);
});
