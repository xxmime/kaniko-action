import * as core from '@actions/core'
import { run } from './run.js'

const main = async (): Promise<void> => {
  const outputs = await run({
    executorPath: core.getInput('executor-path', { required: true }),
    kanikoDir: core.getInput('kaniko-dir'),
    cache: core.getBooleanInput('cache'),
    cacheRepository: core.getInput('cache-repository'),
    cacheDir: core.getInput('cache-dir'),
    cacheTTL: core.getInput('cache-ttl'),
    pushRetry: core.getInput('push-retry'),
    registryMirrors: core.getMultilineInput('registry-mirror'),
    verbosity: core.getInput('verbosity'),
    kanikoArgs: core.getMultilineInput('kaniko-args'),
    buildArgs: core.getMultilineInput('build-args'),
    context: core.getInput('context'),
    file: core.getInput('file'),
    labels: core.getMultilineInput('labels'),
    push: core.getBooleanInput('push'),
    tags: core.getMultilineInput('tags'),
    target: core.getInput('target'),
    tarPath: core.getInput('tar-path'),
    ociLayoutPath: core.getInput('oci-layout-path'),
    sandbox: core.getBooleanInput('sandbox'),
    cleanup: core.getBooleanInput('cleanup'),
    force: core.getBooleanInput('force'),
    noPushCache: core.getBooleanInput('no-push-cache'),
    insecure: core.getBooleanInput('insecure'),
    insecurePull: core.getBooleanInput('insecure-pull'),
    skipTlsVerify: core.getBooleanInput('skip-tls-verify'),
    skipTlsVerifyPull: core.getBooleanInput('skip-tls-verify-pull'),
  })
  if (outputs.digest) {
    core.setOutput('digest', outputs.digest)
  }
}

main().catch((e: Error) => {
  core.setFailed(e)
  console.error(e)
})
