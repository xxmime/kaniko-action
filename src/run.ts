import { promises as fs } from 'node:fs'
import * as path from 'node:path'
import * as core from '@actions/core'
import * as exec from '@actions/exec'

type Inputs = {
  executorPath: string
  kanikoDir: string
  cache: boolean
  cacheRepository: string
  cacheDir: string
  cacheTTL: string
  pushRetry: string
  registryMirrors: string[]
  verbosity: string
  kanikoArgs: string[]
  buildArgs: string[]
  context: string
  file: string
  labels: string[]
  push: boolean
  tags: string[]
  target: string
  tarPath: string
  ociLayoutPath: string
  sandbox: boolean
  cleanup: boolean
  force: boolean
  noPushCache: boolean
  insecure: boolean
  insecurePull: boolean
  skipTlsVerify: boolean
  skipTlsVerifyPull: boolean
}

type Outputs = {
  digest: string
}

export const run = async (inputs: Inputs): Promise<Outputs> => {
  const runnerTempDir = process.env.RUNNER_TEMP || require('node:os').tmpdir()
  const outputsDir = path.join(runnerTempDir, 'kaniko-action-outputs')
  await fs.mkdir(outputsDir, { recursive: true })

  return runLocal(inputs, outputsDir)
}

const runLocal = async (inputs: Inputs, outputsDir: string): Promise<Outputs> => {
  const args = generateLocalArgs(inputs, outputsDir)
  await withTime('Built', () => exec.exec(inputs.executorPath, args))

  const digestFile = path.join(outputsDir, 'digest')
  const digest = await readDigestFile(digestFile)
  core.info(digest)
  return { digest }
}

const withTime = async <T>(message: string, f: () => Promise<T>): Promise<T> => {
  const start = Date.now()
  const value = await f()
  const end = Date.now()
  const seconds = (end - start) / 1000
  core.info(`${message} in ${seconds}s`)
  return value
}

export const generateLocalArgs = (inputs: Inputs, outputsDir: string): string[] => {
  const args = ['--context', `dir://${path.resolve(inputs.context)}`, '--digest-file', path.join(outputsDir, 'digest')]

  appendKanikoFlags(args, inputs)
  return args
}

const appendKanikoFlags = (args: string[], inputs: Inputs) => {
  if (inputs.file) {
    const dockerfileInContext = path.relative(inputs.context, inputs.file)
    args.push('--dockerfile', dockerfileInContext)
  }
  for (const buildArg of inputs.buildArgs) {
    args.push('--build-arg', buildArg)
  }
  for (const label of inputs.labels) {
    args.push('--label', label)
  }
  if (!inputs.push) {
    args.push('--no-push')
  }
  for (const tag of inputs.tags) {
    args.push('--destination', tag)
  }
  if (inputs.target) {
    args.push('--target', inputs.target)
  }

  if (inputs.cache) {
    args.push('--cache=true')
    if (inputs.cacheDir) {
      args.push('--cache-dir', inputs.cacheDir)
    }
    if (inputs.cacheRepository) {
      args.push('--cache-repo', inputs.cacheRepository)
    }
  }
  if (inputs.noPushCache) {
    args.push('--no-push-cache')
  }
  if (inputs.cacheTTL) {
    args.push('--cache-ttl', inputs.cacheTTL)
  }
  if (inputs.pushRetry) {
    args.push('--push-retry', inputs.pushRetry)
  }
  for (const mirror of inputs.registryMirrors) {
    args.push('--registry-mirror', mirror)
  }
  if (inputs.verbosity) {
    args.push('--verbosity', inputs.verbosity)
  }
  if (inputs.kanikoDir) {
    args.push('--kaniko-dir', inputs.kanikoDir)
  }
  if (inputs.tarPath) {
    args.push('--tar-path', inputs.tarPath)
  }
  if (inputs.ociLayoutPath) {
    args.push('--oci-layout-path', inputs.ociLayoutPath)
  }
  if (inputs.sandbox) {
    args.push('--sandbox')
  }
  if (inputs.cleanup) {
    args.push('--cleanup')
  }
  if (inputs.force) {
    args.push('--force')
  }
  if (inputs.insecure) {
    args.push('--insecure')
  }
  if (inputs.insecurePull) {
    args.push('--insecure-pull')
  }
  if (inputs.skipTlsVerify) {
    args.push('--skip-tls-verify')
  }
  if (inputs.skipTlsVerifyPull) {
    args.push('--skip-tls-verify-pull')
  }

  args.push(...inputs.kanikoArgs)
}

const readDigestFile = async (p: string) => {
  try {
    return (await fs.readFile(p)).toString().trim()
  } catch {
    return ''
  }
}