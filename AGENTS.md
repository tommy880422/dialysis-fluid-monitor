# 第二組專題操作指引

[English](#second-group-project-instructions)

## Plan first and delegate · 先規劃，再分工

- Start in **Plan mode** for every new feature or code change, including small fixes. Have the planning subagent inspect the current code and draft the goal, affected files, and how students can test the result. Review the plan with the student and wait for approval before changing code.
- After approval, leave Plan mode and delegate the code changes and verification to the implementation subagent. Delegate Git tasks such as status checks, commits, and pushes to the Git subagent. Plan approval covers implementation. A commit or push needs authorization from the user or the invoked publishing skill.
- 每次新增功能或修改程式碼（包括小修正），都先進入 **Plan 模式**。請規劃代理查看現有程式碼，列出目標、受影響的檔案，以及學生可以怎麼驗證結果。和學生一起確認計畫，獲得同意後再修改程式碼。
- 計畫獲得同意後，離開 Plan 模式，交由實作代理修改並驗證。Git 狀態檢查、提交與推送交由 Git 代理處理。確認計畫即同意實作。提交或推送須由使用者或已呼叫的發布技能授權。

| Work · 工作 | Codex subagent model | Claude Code subagent and model |
| --- | --- | --- |
| Planning · 規劃 | `gpt-6.2-astra` | `class-planner` · Claude Opus 5.5 |
| Implementation · 實作 | `gpt-6.1-terra` | `class-implementer` · Claude Sonnet 5.5 |
| Git · 版本控制 | `gpt-6-luna` | `class-git` · Claude Haiku 5.5 |

In Codex, select the listed model when spawning the subagent. In Claude Code, use the named project subagent so its configuration selects the exact model. If the required mode, subagent, or model is unavailable, explain what is missing and ask before using a different workflow or model.

在 Codex 啟動子代理時，請選用表中的模型。在 Claude Code，請使用表中的專案子代理，由設定檔指定模型。若無法使用指定的模式、代理或模型，請說明原因，並先詢問是否可以改用其他流程或模型。

### 應用程式開發

- 所有應用程式的開發程式碼、圖片及其他資源都必須放在此儲存庫的 `src/` 資料夾內。

### 開發理念

- 優先採用簡單的解法，避免過度設計。
- 撰寫清楚、容易理解的程式碼。
- 開發時考量長期維護。

### 測試與發布

- 先讀 [README.md](README.md) 了解居家水分監測原型。使用示範資料或虛構讀數，在瀏覽器開啟 `index.html`，重新操作受修改影響的流程。真實病人資料請留在專案之外。
- 測試後，在 Codex 開啟本機的小組 Git 專案資料夾，確認目前分支是 `main`。準備好發布時，在對話框輸入 `$dialysis-monitor-pr`。[技能](.agents/skills/dialysis-monitor-pr/SKILL.md) 會檢查這次要發布的修改、視需要建立提交，再推送到 GitHub 的 `main`。
- 如果只想預覽將發布的內容及確認是否有推送限制，請輸入 `$dialysis-monitor-pr check`。
- 確認 `origin` 指向小組的 GitHub 儲存庫，推送時使用有寫入權限的 GitHub 帳號。

## Second group project instructions

[繁體中文](#第二組專題操作指引)

- Read [README.md](README.md) for the home fluid monitoring prototype. Open `index.html` in a browser and repeat the affected workflow with demo data or fictional readings. Keep real patient data outside the project.
- After testing, open the group's local Git checkout in Codex on `main`. When ready to publish, type `$dialysis-monitor-pr` in chat. The [skill](.agents/skills/dialysis-monitor-pr/SKILL.md) checks the intended changes, commits them as needed, and pushes directly to GitHub's `main`.
- To preview the changes and check for publishing restrictions, type `$dialysis-monitor-pr check`.
- Use the group's GitHub repository as `origin` and a GitHub account with write access for pushing.

### App development

- Keep all app development code, images, and other app assets inside this repository's `src/` directory.

### Development philosophy

- Prefer simple solutions over clever ones.
- Write code that is clear and self-explanatory.
- Build with the long term in mind.
