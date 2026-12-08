# 居家水分監測：開發提示 / Development prompts

每次只複製一個提示到 Codex 對話框，選擇中文或英文。依小組 `AGENTS.md` 先規劃、確認計畫後再實作及驗證；使用指定技術與相關技能。保留原始原型，依既有 `index.html` 設計和專案 `README.md` 的 UI-Flow 開發，所有應用程式碼放在 `src/`。只用虛構讀數，不更改醫療判讀規則。每一步完成後，自己在瀏覽器試用並描述觀察到的情況，再決定下一步。

Copy one prompt at a time into Codex chat, in either language. Follow the group `AGENTS.md` and approve the plan before implementation and verification. Preserve the original prototype, follow the existing `index.html` design and project `README.md` UI-Flow, and keep application code and assets in `src/`. Use fictional readings and the existing classroom scoring rules. After each step, try it in a browser and describe what you observe before choosing the next step.

課程指定技術為原生 HTML、CSS、JavaScript、Express、Node.js 24 LTS（透過 macOS 的 nvm 安裝），以及 Node 內建的 `node:sqlite`。CSS 使用 JWC 技能，需要簡單動畫時參考 `jwc-animation`。

Use plain HTML, CSS, JavaScript, Express, Node.js 24 LTS installed through macOS nvm, and Node's built-in `node:sqlite`. Use the JWC CSS skills and refer to `jwc-animation` for simple motion as needed.

請讓代理執行設定、安裝、啟動、重啟及測試指令，並提供預覽連結。你在對話中核准計畫，再用瀏覽器試用。

Have the agent run setup, installation, startup, restarts, and test commands and give you a preview link. Approve plans in chat and try the result in your browser.

## 階段 1：啟動與介面 / Stage 1: Start and interface

1. **確認起點 / Check the starter**
   - 中文：請依 `src/README.md` 內的 macOS 啟動提示，直接幫我檢查 nvm、選用 Node.js 24 LTS、安裝套件並啟動本機預覽。請由你執行所有指令。確認首頁可開啟，給我預覽連結，讓我點「開始今天的量測」確認看到量測前問題。保留原始檔案，操作限於本機。
   - English: Follow the macOS startup prompt in `src/README.md` to check nvm, select Node.js 24 LTS, install dependencies, and start a local preview. Run every command yourself. Verify the home page loads, then give me the preview link so I can choose Start today's measurement and check that the preparation question appears. Preserve the original files and keep the work local.
   - 檢查 / Check: 首頁按鈕開啟量測前問題 / The home button opens the preparation question.

2. **版面與導覽 / Layout and navigation**
   - 中文：請依原有設計，在 `src/` 建立應用程式的基本版面及導覽，沿用現有控制項與畫面名稱；先讓我能查看並切換主要畫面。
   - English: Build the app's basic layout and navigation in `src/` using the existing design, controls, and screen names. Let me view and switch between the main screens.
   - 檢查 / Check: 切換主要畫面並對照原型 / Switch main screens and compare them with the prototype.

## 階段 2：資料基礎 / Stage 2: Data foundation

3. **本機資料 / Local data**
   - 中文：請用指定的 SQLite 設定相互關聯的虛構使用者資料、設定和量測紀錄，加入可重複使用的示範資料建立方式，並說明如何檢查關聯。
   - English: Use the required SQLite setup for linked fictional profiles, settings, and measurements. Add a repeatable way to create sample data and explain how to check the relationships.
   - 檢查 / Check: 重新啟動後可查到示範資料及其關聯 / Sample data and its relationships remain visible after restart.

## 階段 3：量測流程 / Stage 3: Measurement flow

4. **量測前檢查 / Preparation**
   - 中文：請實作量測前問題的「是／否」分支、「是」的休息倒數，以及在家或透析後量測類型選擇，依原型和流程圖操作。
   - English: Implement the preparation question's yes/no branches, the rest countdown for yes, and the at-home or post-dialysis measurement choice, following the prototype and diagram.
   - 檢查 / Check: 測試兩個答案、倒數與類型選擇 / Try both answers, the countdown, and measurement type selection.

5. **基本讀數 / Initial readings**
   - 中文：請實作體重、血壓、心跳及三次皮膚水分輸入，並依原型顯示讀數差異過大時的重新量測流程。
   - English: Implement weight, blood pressure, pulse, and three skin moisture inputs, including the prototype's retry flow when the readings vary too much.
   - 檢查 / Check: 以虛構穩定與差異大的讀數測試繼續和重新量測 / Try fictional stable and widely varying readings to check continue and retry.

6. **ReDS 與喘的程度 / ReDS and breathlessness**
   - 中文：請依設定實作適用 ReDS 時輸入肺水、不適用時略過，接著選擇喘的程度，保持原型的畫面順序。
   - English: Use the settings to show the ReDS lung fluid input when applicable and skip it otherwise, then ask for the breathlessness rating in the prototype's order.
   - 檢查 / Check: 測試適用及不適用 ReDS，兩者都到喘的程度 / Try both ReDS paths and confirm both reach the rating.

7. **完成與儲存 / Finish and save**
   - 中文：請驗證必要輸入，按「完成」時只將一筆完整量測存入 SQLite，並顯示清楚的輸入錯誤；不要新增判讀規則。
   - English: Validate required inputs and save exactly one complete measurement to SQLite on Finish. Show clear input errors and add no scoring rules.
   - 檢查 / Check: 錯誤輸入不能儲存；正確提交後重新啟動仍只有一筆 / Invalid input cannot save; a valid submission remains one record after restart.

8. **結果與校正期 / Results and calibration**
   - 中文：請依原 `README.md` 和 `index.html` 的現有邏輯重現課堂示範的燈號、校正期及計分明細，不改變規則，並說明結果如何對應輸入。
   - English: Reproduce the classroom status, calibration period, and scoring explanation using the existing `README.md` and `index.html` logic without changing rules. Explain how the result matches the inputs.
   - 檢查 / Check: 用虛構讀數比較原型與新結果的燈號和明細 / Compare status and breakdown with the original using fictional readings.

## 階段 4：回顧與設定 / Stage 4: Review and settings

9. **紀錄 / History**
   - 中文：請顯示已儲存的量測紀錄，選一筆時重新開啟同一筆結果與計分明細。
   - English: Show saved measurements in History and reopen the same result and scoring details when one is selected.
   - 檢查 / Check: 儲存後重載頁面，再從紀錄開啟同一結果 / Reload after saving and reopen the same result from History.

10. **趨勢 / Trends**
    - 中文：請依原型顯示歷次肺水、皮膚水分及體重趨勢，包含原有的基準與參考標記。
    - English: Reproduce the prototype's lung fluid, skin moisture, and weight trends, including its baseline and reference markers.
    - 檢查 / Check: 以多筆虛構紀錄切換圖表，核對數值與標記 / Switch charts with several fictional records and check values and markers.

11. **設定與語言 / Settings and language**
    - 中文：請依原型實作使用者資料、設定和既有語言切換；角色與密碼僅作課堂示範，保留判讀標準及參考資料來源。
    - English: Implement profile, settings, and the existing language switch as in the prototype. Keep roles and passwords demo-only, and preserve the criteria and reference sources.
    - 檢查 / Check: 修改虛構設定、重新載入並切換語言，確認內容與參考來源可見 / Change fictional settings, reload, switch language, and check the content and references remain available.

## 階段 5：完整驗證 / Stage 5: End-to-end verification

12. **重新走完整流程 / Repeat the full flow**
    - 中文：請從乾淨啟動開始，以虛構讀數逐步測試流程圖所有主要分支，包括休息、重新量測、ReDS 適用與略過、儲存、結果、紀錄、趨勢及設定；重載頁面和重啟伺服器後再檢查。列出結果與未解決問題，不要推送遠端。
    - English: From a clean start, test every key flowchart branch with fictional readings: rest, retry, ReDS applicable and skipped, save, results, history, trends, and settings. Check again after reloading and restarting the server. List results and unresolved issues; do not push remotely.
    - 檢查 / Check: 每個分支有可重現結果，重載及重啟後資料仍正確 / Each branch has a reproducible outcome and data remains correct after reload and restart.

### 選做：下載 CSV · Optional: Download CSV

**繁體中文**
> 請依 AGENTS.md 先規劃並等我同意。從已儲存的量測紀錄提供 CSV 下載，每筆量測一列，標示量測時間、類型、數值與單位。未使用 ReDS 的紀錄，該欄留白。請由你重啟預覽，再以兩筆虛構量測比對紀錄頁與下載內容。

**English**
> Follow AGENTS.md and wait for plan approval. Add a CSV download with one row per saved measurement, including the time, type, readings, and units. Leave ReDS blank when it was skipped. Restart the preview and compare two fictional entries in History with the downloaded rows.
