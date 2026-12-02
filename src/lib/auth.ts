import { createInstallationToken, getInstallationId, signAppJwt } from './github-client'
import { GITHUB_CONFIG } from '@/consts'
import { useAuthStore } from '@/hooks/use-auth'
import { toast } from 'sonner'

const LEGACY_STORAGE_KEYS = ['github_token', 'p_info'] as const
let installationToken: string | null = null

/**
 * Older releases encrypted the private key with a public browser key and stored
 * it beside the installation token. Neither value may remain in web storage.
 */
export function clearLegacyCredentialStorage(): void {
	if (typeof sessionStorage === 'undefined') return

	for (const key of LEGACY_STORAGE_KEYS) {
		try {
			sessionStorage.removeItem(key)
		} catch {
			// Storage can be unavailable in hardened or private browser modes.
		}
	}
}

export function clearAllAuthCache(): void {
	installationToken = null
	clearLegacyCredentialStorage()
}

export function hasAuth(): boolean {
	return Boolean(installationToken || useAuthStore.getState().privateKey)
}

/**
 * Returns a short-lived GitHub App installation token. The token lives only in
 * this module's memory so a reload always requires the selected key again.
 */
export async function getAuthToken(): Promise<string> {
	if (!GITHUB_CONFIG.OWNER || !GITHUB_CONFIG.REPO || !GITHUB_CONFIG.APP_ID) {
		throw new Error('请先配置 GitHub 仓库和 GitHub App，再保存到远程。')
	}

	if (installationToken) {
		toast.info('正在复用当前会话的临时授权...')
		return installationToken
	}

	const privateKey = useAuthStore.getState().privateKey
	if (!privateKey) {
		throw new Error('需要先设置私钥。请使用 useAuth().setPrivateKey()')
	}

	toast.info('正在签发 JWT...')
	const jwt = signAppJwt(GITHUB_CONFIG.APP_ID, privateKey)

	toast.info('正在获取安装信息...')
	const installationId = await getInstallationId(jwt, GITHUB_CONFIG.OWNER, GITHUB_CONFIG.REPO)

	toast.info('正在创建安装令牌...')
	const token = await createInstallationToken(jwt, installationId)

	installationToken = token
	return installationToken
}

// Purge credentials left by earlier releases as soon as the client module loads.
clearLegacyCredentialStorage()
