import { getReadableOnColor, hexToRgb } from "../color";

describe("color utils", () => {
  test("hexToRgb parses 6-digit hex", () => {
    expect(hexToRgb("#ffffff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb("#000000")).toEqual({ r: 0, g: 0, b: 0 });
  });

  test("hexToRgb parses 3-digit hex", () => {
    expect(hexToRgb("#abc")).toEqual({ r: 170, g: 187, b: 204 });
  });

  test("getReadableOnColor returns dark text for light backgrounds", () => {
    expect(getReadableOnColor("#ffffff")).toBe("#111111");
    expect(getReadableOnColor("#E3F2FD")).toBe("#111111");
  });

  test("getReadableOnColor returns white text for dark backgrounds", () => {
    expect(getReadableOnColor("#000000")).toBe("#FFFFFF");
    expect(getReadableOnColor("#003D46")).toBe("#FFFFFF");
  });
});
