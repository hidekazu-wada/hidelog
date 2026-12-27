import { SITE_BASE } from '../consts'

/** サイト内のリンクを、どのページから押しても同じ場所へ行く形（頭に / が付く形）にそろえる。上のメニューと画面の下で使う */
export const normalizeHref = (url: string) => {
	const base = SITE_BASE.endsWith('/') ? SITE_BASE.slice(0, -1) : SITE_BASE
	const hasBase = Boolean(base)

	if (!url || url === '/') {
		return hasBase ? `${base}/` : '/'
	}

	const sanitizedPath = url.startsWith('/') ? url.slice(1) : url
	return hasBase ? `${base}/${sanitizedPath}` : `/${sanitizedPath}`
}
