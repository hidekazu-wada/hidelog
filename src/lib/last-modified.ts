import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const REPO_URL = 'https://github.com/hidekazu-wada/hidelog.git'

const git = (...args: string[]) =>
	execFileSync('git', args, {
		encoding: 'utf8',
		timeout: 60_000,
		stdio: ['ignore', 'pipe', 'pipe'],
	}).trim()

// Vercel は直近10回分の履歴しか写さない（--depth=10）ので、そのまま git log を引くと
// 古い記事に10回前の日付が付く。浅い写しのときだけ、履歴（ファイルの中身は除く）を別の場所に取り直す。
function openHistory() {
	try {
		const head = git('rev-parse', 'HEAD')
		if (git('rev-parse', '--is-shallow-repository') === 'false') {
			return { dir: git('rev-parse', '--absolute-git-dir'), head }
		}
		const dir = mkdtempSync(join(tmpdir(), 'hidelog-history-'))
		git('clone', '-q', '--bare', '--filter=blob:none', REPO_URL, dir)
		git('--git-dir', dir, 'cat-file', '-e', `${head}^{commit}`)
		return { dir, head }
	} catch (error) {
		// eslint-disable-next-line no-console
		console.warn(
			'[last-modified] 履歴を取れないため、記事の日付で代える',
			error
		)
		return undefined
	}
}

let history: ReturnType<typeof openHistory> | null = null

/** 記事のファイルを最後に直した日。履歴から引けないときは undefined（ずれた日付は返さない） */
export function getLastModified(filePath: string | undefined) {
	if (!filePath) {
		return undefined
	}
	if (history === null) {
		history = openHistory()
	}
	if (!history) {
		return undefined
	}
	const { dir, head } = history
	const date = git(
		'--git-dir',
		dir,
		'log',
		'-1',
		'--format=%cI',
		head,
		'--',
		filePath
	)
	return date ? new Date(date) : undefined
}
