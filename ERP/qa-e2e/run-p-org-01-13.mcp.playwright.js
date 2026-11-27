/**
 * MCP Playwright: browser_run_code_unsafe → filename ERP/qa-e2e/run-p-org-01-13.mcp.playwright.js
 */
const runPOrg = require('./run-p-org-01-13.playwright.js');

module.exports = async (page) => runPOrg(page, { log: true });