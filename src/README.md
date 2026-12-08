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
