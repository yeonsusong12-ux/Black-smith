import test from "node:test";
import assert from "node:assert/strict";
import { workbenchStep } from "../src/workbench.js";

test("작업대를 사용하면 제작 화면을 연다", () => {
  assert.deepEqual(workbenchStep(false), {
    open: true,
    message: "작업대를 열었습니다. 만들 장비를 선택하세요."
  });
});

test("열린 작업대에서 다시 사용하면 제작 화면을 닫는다", () => {
  assert.deepEqual(workbenchStep(true), {
    open: false,
    message: "작업대 사용을 마쳤습니다."
  });
});
