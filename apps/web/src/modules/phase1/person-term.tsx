import copy from "./person-lesson.vi.json";

export function PersonTerm() {
  return <details>
    <summary><span lang="zh-Hans">人</span> · {copy.lookupLabel}</summary>
    <p>{copy.meaning}</p>
    <p lang="en">person; people (CL:個|个[ge4],位[wei4],名[ming2])</p>
    <p>
      <a href="https://www.mdbg.net/chinese/dictionary?page=cedict">CC-CEDICT</a>
      {" · "}
      <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>
      {" · "}
      <a href="https://www.unicode.org/reports/tr38/#kVietnamese">Unihan kVietnamese</a>
      {" · "}
      <a href="https://www.unicode.org/license.html">Unicode License</a>
    </p>
  </details>;
}
