import { PluginTypes } from 'better-write-types'

let importing = false

/**
 * Runs an import. The file is entirely read before anything changes (`read`),
 * and the open project is saved before being replaced (`open`).
 */
export const runImport = async <T>(
  hooks: PluginTypes.PluginHooks,
  read: () => Promise<T>,
  open: (content: T) => Promise<void>,
) => {
  const { isLoading } = hooks.vueuse.integration.progress

  if (importing) return

  importing = true
  isLoading.value = true

  try {
    const content = await read()

    // does nothing when there is no project
    await hooks.storage.normalize()
    await hooks.local.onSaveProject(false)

    await open(content)

    // otherwise it would only exist in the memory until the next save
    await hooks.local.onSaveProject(false)
  } catch (err: any) {
    if (err?.message === 'cancelled') return

    if (hooks.env.isDev()) console.error(err)

    const messages: Record<string, string> = {
      'wrong-password': 'toast.project.bw.passwordWrong',
      'invalid-bw': 'toast.project.bw.invalid',
      'invalid-docx': 'toast.project.docx.invalid',
    }

    hooks.toast.error(
      hooks.i18n.t(messages[err?.message] ?? 'toast.generics.error'),
    )
  } finally {
    importing = false
    isLoading.value = false
  }
}
