# 居家水分監測 / Home fluid monitoring

## 啟動與測試 · Start and test

在 Codex 開啟專案，貼上：

> 請使用 macOS nvm 選用 Node.js 24，在 `src/` 執行 `npm ci` 並啟動本機伺服器，給我預覽連結。請用虛構資料測試量測、紀錄、趨勢和下載 CSV，並確認重新啟動後資料仍在。

Open the project in Codex and ask:

> Use macOS nvm to select Node.js 24, run `npm ci` in `src/`, start the local server, and give me the preview link. Use fictional readings to test measurement, history, trends and CSV download, and check that data survives a restart.

The live app is at `http://localhost:3002/`; `/reference` retains the original browser-storage prototype. In the live app, Settings can load fictional demo data; replacing existing measurements requires confirmation. Complete the measurement wizard, open a reading in History, change settings and revisit the result, and download CSV from History. Restart and check the same readings remain. The original browser records are not imported.

正式操作畫面是 `http://localhost:3002/`，`/reference` 保留原始瀏覽器儲存原型。設定中可載入虛構示範資料；取代現有紀錄前須確認。完成量測後，到紀錄查看結果、下載 CSV，並重新啟動確認資料仍在。原始原型的瀏覽器紀錄不會匯入。

## 資料 · Data

The app stores one fictional profile and measurements in `server/dialysis.sqlite` using Node's built-in SQLite. This file and dependencies are ignored by Git. Empty records remain empty after restart; demo data loads only on request. The CSV is a browser download, not a file in the project. Use fictional data only. Language preference stays in browser storage.

應用程式將一份虛構基本資料及量測紀錄儲存在 `server/dialysis.sqlite`；資料庫和套件不加入 Git。清空後重新啟動不會自動產生紀錄；示範資料須手動載入。CSV 由瀏覽器下載，不寫入專案。請只使用虛構資料；語言選擇留在瀏覽器。

## 課堂線上試用 · Online classroom preview

這是公開連結，任何取得連結的人都能開啟；不需要電子郵件或密碼。**只輸入虛構資料，絕不輸入真實個案或病人資料。** 每次試用都是新的暫存資料庫，結束後資料會消失。網址固定，但只在工作流程執行期間可用。

在 Codex 開啟小組專案，貼上：

> 請從 GitHub 的 `main` 啟動 Classroom preview 工作流程。等到執行中的工作顯示 Preview ready，確認實際網址及預計結束時間後給我；請告訴我如何提早停止。只使用虛構資料。

也可以在 GitHub 小組儲存庫點 **Actions → Classroom preview → Run workflow**，選 `main` 並執行。打開該次執行，等待「Start and check preview」記錄顯示 **Preview ready**；執行仍應顯示進行中。開啟顯示的網址；若 ngrok 顯示中間提示頁，按 Visit Site。執行包含安裝時間，最長一小時，並會自動停止。要提早結束，在該次執行頁點 **Cancel workflow**。如有另一個試用正在執行，新執行會等待；較新的等待中執行可能取代較舊的等待中執行。

This link is public: anyone with it can open it without an email or password. **Use fictional data only; never enter real case or patient data.** Each run starts with a fresh temporary database, which disappears when the run ends. The URL is stable but works only while the workflow is running.

Open the group project in Codex and paste:

> Start the Classroom preview workflow from GitHub `main`. Wait until the running workflow says Preview ready, then give me the actual URL and approximate stop time. Tell me how to stop it early. Use fictional data only.

Alternatively, in the group's GitHub repository choose **Actions → Classroom preview → Run workflow**, select `main`, and run it. Open that run and wait for **Preview ready** in the “Start and check preview” log; the run should still be in progress. Open the displayed URL; if ngrok shows an interstitial, select Visit Site. It stops automatically within one hour, including setup time. To stop early, select **Cancel workflow** on the run page. A new run waits while another preview is active; a newer waiting run can replace an older waiting run.

### 助教一次設定 · One-time TA setup

1. 在 ngrok 保留此小組專用的網域，建立僅限該網域的 agent authtoken；每組使用不同網域和受限 token。參考 [ngrok agent authtokens](https://ngrok.com/docs/gateway/agent/authtokens)。
2. 在此 GitHub 儲存庫的 **Settings → Secrets and variables → Actions**，新增 variable `NGROK_PREVIEW_URL`，值為完整的 `https://` 保留網域（不含路徑或結尾斜線）；新增 secret `NGROK_AUTHTOKEN`，值為該受限 token。不要把 token 貼到聊天、程式碼或 variable。
3. 確保有權限啟動 Actions 且 GitHub Actions 與 ngrok 方案可用。工作流程在 `main` 上發布後，實際執行一次，確認網址、畫面和功能正常，並確認取消後連結停止。固定網址不是身分驗證；只供虛構課堂資料使用。

1. Reserve a dedicated ngrok domain for this group and create an agent authtoken restricted to that domain; use a different domain and scoped token for each group. See [ngrok agent authtokens](https://ngrok.com/docs/gateway/agent/authtokens).
2. In this repository's **Settings → Secrets and variables → Actions**, add variable `NGROK_PREVIEW_URL` as the full reserved `https://` hostname (no path or trailing slash), and secret `NGROK_AUTHTOKEN` as its scoped token. Do not paste the token into chat, code, or a variable.
3. Ensure students can run Actions and that the GitHub Actions and ngrok plans support this setup. Once the workflow is published on `main`, run it once, check the URL, page and app, then confirm cancellation stops the link. A stable URL does not provide authentication; use fictional classroom data only.
