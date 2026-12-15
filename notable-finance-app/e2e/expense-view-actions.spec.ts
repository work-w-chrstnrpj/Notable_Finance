import { test, expect, _electron as electron, type ElectronApplication, type Page } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// expense-views/02 in the built app: SQLite → IPC → production renderer, no Notion.
test.use({ trace: 'retain-on-failure', screenshot: 'only-on-failure' })

let app: ElectronApplication
let win: Page
let userData: string
const now = new Date()
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const yesterday = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))
const purchaseDate = iso(new Date(now.getFullYear(), now.getMonth(), 1))
const launch = () => electron.launch({ args: ['.'], env: { ...process.env, NF_USER_DATA_DIR: userData } })
const expenses = [
  { id: 'visa-1', title: 'Visa groceries', account: 'visa', category: 'groc' },
  { id: 'visa-2', title: 'Visa pasabuy', account: 'visa', category: 'pas' },
  { id: 'master-1', title: 'Master fuel', account: 'master', category: 'groc' },
  { id: 'cash-1', title: 'Cash pasabuy', account: 'cash', category: 'pas' },
]

test.beforeAll(async () => {
  userData = mkdtempSync(join(tmpdir(), 'nf-expense-view-actions-'))
  const first = await launch()
  await first.firstWindow()
  await first.close()
  execFileSync(process.execPath, ['-e', `
    const { DatabaseSync } = require('node:sqlite')
    const { join } = require('node:path')
    const db = new DatabaseSync(join(process.env.NF_USER_DATA_DIR, 'notable-finance.sqlite'))
    const now = Date.now()
    const account = db.prepare('INSERT INTO accounts (id, notion_page_id, account_name, account_type, inactive, billing_day, due_day, created_at) VALUES (?, ?, ?, ?, 0, 15, 10, ?)')
    account.run('cash', 'synced-cash', 'Wallet Cash', 'Cash', now)
    account.run('visa', 'synced-visa', 'Visa Card', 'Credit Account', now)
    account.run('master', 'synced-master', 'Master Card', 'Credit Account', now)
    const category = db.prepare('INSERT INTO expense_categories (id, notion_page_id, name, created_at) VALUES (?, ?, ?, ?)')
    category.run('groc', 'synced-groc', 'Groceries', now)
    category.run('pas', 'synced-pas', 'Pasabuy', now)
    const insert = db.prepare(
      'INSERT INTO expenses (id, notion_page_id, title, amount, interest, account_id, category_id, purchase_date, payment_status, sync_state, local_updated_at, created_at) VALUES (?, ?, ?, 100, 0, ?, ?, ?, ?, ?, ?, ?)'
    )
    for (const e of ${JSON.stringify(expenses)}) {
      insert.run(e.id, 'synced-' + e.id, e.title, e.account, e.category, ${JSON.stringify(purchaseDate)}, 'Unpaid', 'clean', now, now)
    }
    db.close()
  `], { env: { ...process.env, NF_USER_DATA_DIR: userData }, stdio: 'pipe' })
  app = await launch()
  win = await app.firstWindow()
  await win.waitForSelector('.sidebar')
  await win.evaluate(() => { window.location.hash = '#/expense' })
})

test.afterAll(async () => { await app?.close() })

async function view(name: string) {
  await win.getByRole('button', { name, exact: true }).click()
}
async function selectRows(...titles: string[]) {
  for (const title of titles) {
    await win.getByRole('row').filter({ hasText: title }).getByRole('button', { name: 'Select row' }).click()
  }
}
async function clearSelection() {
  await win.keyboard.press('Escape')
  await view('Monthly')
}
const newExpense = async () => {
  await win.getByRole('button', { name: 'New Expense', exact: true }).click()
  return win.getByRole('dialog', { name: 'New Expense' })
}
const control = (dialog: ReturnType<Page['getByRole']>, label: string) =>
  dialog.getByRole(['Purchase Date', 'Payment Amount'].includes(label) ? 'textbox' : 'combobox', { name: label, exact: true })

test('expense-views/02#AC1 Daily Add starts on the viewed day; Weekly stays blank', async () => {
  await view('Daily')
  // Step back one day so the viewed day is not today.
  await win.getByRole('button', { name: 'Previous', exact: true }).click()
  let dialog = await newExpense()
  await expect(control(dialog, 'Purchase Date')).toHaveValue(yesterday)
  await dialog.getByRole('button', { name: 'Close' }).click()
  await win.getByRole('button', { name: 'Next', exact: true }).click()
  await view('Weekly')
  dialog = await newExpense()
  await expect(control(dialog, 'Purchase Date')).toHaveValue('')
  await dialog.getByRole('button', { name: 'Close' }).click()
})

test('expense-views/02#AC10 Income Daily New Income starts on the viewed day', async () => {
  await win.evaluate(() => { window.location.hash = '#/income' })
  await win.getByRole('button', { name: 'Daily', exact: true }).click()
  await win.getByRole('button', { name: 'Previous', exact: true }).click()
  await win.getByRole('button', { name: 'New Income', exact: true }).click()
  const dialog = win.getByRole('dialog', { name: 'New Income' })
  await expect(dialog.getByRole('textbox', { name: 'Date', exact: true })).toHaveValue(yesterday)
  await dialog.getByRole('button', { name: 'Close' }).click()
  await win.getByRole('button', { name: 'Next', exact: true }).click()
  await win.evaluate(() => { window.location.hash = '#/expense' })
})

test('expense-views/02#AC2 CC Transactions Add offers credit accounts only', async () => {
  await view('CC Transactions')
  const dialog = await newExpense()
  await control(dialog, 'Accounts').click()
  const options = win.getByRole('listbox').getByRole('option')
  await expect(options.filter({ hasText: 'Visa Card' })).toHaveCount(1)
  await expect(options.filter({ hasText: 'Master Card' })).toHaveCount(1)
  await expect(options.filter({ hasText: 'Wallet Cash' })).toHaveCount(0)
  await win.keyboard.press('Escape')
  await dialog.getByRole('button', { name: 'Close' }).click()
})

test('expense-views/02#AC9 CC Transactions, Installments and Pasabuy start on the first credit account; To Pay does not', async () => {
  for (const name of ['CC Transactions', 'Installments', 'Pasabuy']) {
    await view(name)
    const dialog = await newExpense()
    await expect(control(dialog, 'Accounts')).toContainText('Master Card')
    await dialog.getByRole('button', { name: 'Close' }).click()
  }
  await view('To Pay')
  const dialog = await newExpense()
  await expect(control(dialog, 'Accounts')).toContainText('— None —')
  await dialog.getByRole('button', { name: 'Close' }).click()
})

test('expense-views/02#AC3 Pasabuy Add starts in Pasabuy; Installments Add starts as Installment', async () => {
  await view('Pasabuy')
  let dialog = await newExpense()
  await expect(control(dialog, 'Categories')).toContainText('Pasabuy')
  await dialog.getByRole('button', { name: 'Close' }).click()
  await view('Installments')
  dialog = await newExpense()
  await control(dialog, 'Accounts').click()
  await win.getByRole('listbox').getByRole('option', { name: 'Visa Card' }).click()
  await expect(control(dialog, 'Payment Status')).toHaveValue('Installment')
  await dialog.getByRole('button', { name: 'Close' }).click()
})

test('expense-views/02#AC4 AC5 Cover needs one shared credit account and creates on it', async () => {
  await view('CC Transactions')
  await selectRows('Visa groceries', 'Master fuel')
  const cover = win.getByRole('button', { name: 'Cover the expense' })
  await cover.click()
  await expect(win.getByRole('alert').filter({ hasText: /same credit account/i })).toBeVisible()
  await expect(win.getByRole('dialog', { name: /Cover 2 Expenses/ })).toHaveCount(0)
  await selectRows('Master fuel', 'Visa pasabuy')
  await cover.click()
  const dialog = win.getByRole('dialog', { name: 'Cover 2 Expenses' })
  await dialog.getByRole('button', { name: 'New', exact: true }).click()
  const ccAccount = control(dialog, 'CC Account')
  await expect(ccAccount).toBeDisabled()
  await expect(ccAccount).toHaveValue('visa')
  // AC8: two single-payment 100.00 expenses → 200.00 suggested.
  await expect(control(dialog, 'Payment Amount')).toHaveValue('200.00')
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await clearSelection()
})

test('expense-views/02#AC6 To Pay offers Cover for a credit selection only', async () => {
  await view('To Pay')
  await selectRows('Visa groceries')
  await win.getByRole('button', { name: 'Cover the expense' }).click()
  const toPayCover = win.getByRole('dialog', { name: 'Cover 1 Expense' })
  await expect(toPayCover).toBeVisible()
  await toPayCover.getByRole('button', { name: 'Cancel' }).click()
  await selectRows('Visa groceries', 'Cash pasabuy')
  await win.getByRole('button', { name: 'Cover the expense' }).click()
  await expect(win.getByRole('alert').filter({ hasText: /on a credit account can be covered/i })).toBeVisible()
  await clearSelection()
})

test('expense-views/02#AC7 Bulk CC Pay and Bulk Pasabuy follow the selection', async () => {
  await view('Monthly')
  await selectRows('Visa pasabuy', 'Cash pasabuy')
  await win.getByRole('button', { name: 'Edit', exact: true }).click()
  let dialog = win.getByRole('dialog', { name: /Bulk edit 2 expenses/ })
  await dialog.getByRole('button', { name: 'Bulk CC Pay' }).click()
  await expect(dialog.getByText(/Bulk CC Pay needs every selected expense/)).toBeVisible()
  await dialog.getByRole('button', { name: 'Bulk Pasabuy' }).click()
  await expect(dialog.getByText(/Bulk CC Pay needs every selected expense/)).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await selectRows('Cash pasabuy', 'Master fuel')
  await win.getByRole('button', { name: 'Edit', exact: true }).click()
  dialog = win.getByRole('dialog', { name: /Bulk edit 2 expenses/ })
  await dialog.getByRole('button', { name: 'Bulk Pasabuy' }).click()
  await expect(dialog.getByText(/Bulk Pasabuy needs every selected expense/)).toBeVisible()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
})
