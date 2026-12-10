import { chromium } from "@playwright/test"
const b = await chromium.launch()
const page = await b.newPage()
page.on("console", m => /vite/.test(m.text()) || console.log("C", m.text().slice(0,600)))
page.on("pageerror", e => console.log("E", e.message))
for (const fw of (process.argv[2]??"effect").split(",")) {
await page.goto("http://127.0.0.1:4614/?fixture=drawer&container=portal-root&framework="+fw)
await page.waitForTimeout(800)
const show = () => page.evaluate(() => { const skel = (el, d=0) => "  ".repeat(d)+el.localName+[...el.attributes].filter(a=>/data-slot|data-ui-sdk|hidden|popover|data-(open|closed)/.test(a.name)).map(a=>` ${a.name}=${a.value}`).join("")+(el.matches(":popover-open")?" TOP":"")+"\n"+[...el.children].map(c=>skel(c,d+1)).join(""); return skel(document.querySelector("#root"))+skel(document.querySelector("#portal-root")) })
console.log(fw, await show())
await page.locator("[data-slot=drawer-trigger]").first().click({timeout:2000}).catch(e=>console.log(e.message.slice(0,300)))
await page.waitForTimeout(800)
console.log("AFTER", await show())
}
await b.close()
