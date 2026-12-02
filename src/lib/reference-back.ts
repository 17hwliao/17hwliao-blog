export function referenceBackTarget(path: string) {
	const normalized = path.length > 1 ? path.replace(/\/+$/, '') : '/'
	if (normalized.startsWith('/blog/')) return '/blog'
	if (normalized.startsWith('/projects/')) return '/projects'
	if (normalized.startsWith('/pictures/')) return '/pictures'
	if (normalized.startsWith('/write/')) return '/blog'
	if (['/image-toolbox', '/svgs', '/clock'].includes(normalized)) return '/share'
	return '/'
}
