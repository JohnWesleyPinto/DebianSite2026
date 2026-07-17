import { describe, expect, it } from "vitest";
import { sanitizeInput, isValidCpf } from "./sanitize";

describe("sanitizeInput", () => {
  it("escapes dangerous HTML/XSS characters", () => {
    expect(sanitizeInput("<script>alert('xss')</script>")).toBe(
      "&lt;script&gt;alert(&#x27;xss&#x27;)&lt;&#x2F;script&gt;"
    );
    expect(sanitizeInput("Hello & Welcome / Goodbye")).toBe(
      "Hello &amp; Welcome &#x2F; Goodbye"
    );
    expect(sanitizeInput('John "The Gun"')).toBe("John &quot;The Gun&quot;");
  });

  it("handles empty or null inputs gracefully", () => {
    expect(sanitizeInput("")).toBe("");
  });
});

describe("isValidCpf", () => {
  it("validates correct CPFs", () => {
    // Standard test CPF (valid format)
    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("52998224725")).toBe(true);
  });

  it("rejects invalid CPFs", () => {
    expect(isValidCpf("111.111.111-11")).toBe(false);
    expect(isValidCpf("529.982.247-24")).toBe(false);
    expect(isValidCpf("123")).toBe(false);
    expect(isValidCpf("")).toBe(false);
  });
});
