// Auto-generated backend stub — pure frontend localStorage app
// This stub satisfies the type requirements without a real Motoko backend.

import type { Identity } from "@dfinity/agent";

export type backendInterface = Record<string, never>;

export interface CreateActorOptions {
  agentOptions?: {
    identity?: Identity | Promise<Identity>;
    host?: string;
  };
}

export class ExternalBlob {
  private url?: string;
  private bytes?: Uint8Array;
  public onProgress?: (percentage: number) => void;

  private constructor(
    opts: { url?: string; bytes?: Uint8Array },
    onProgress?: (percentage: number) => void,
  ) {
    this.url = opts.url;
    this.bytes = opts.bytes;
    this.onProgress = onProgress;
  }

  static fromURL(url: string): ExternalBlob {
    return new ExternalBlob({ url });
  }

  static fromBytes(
    bytes: Uint8Array,
    onProgress?: (percentage: number) => void,
  ): ExternalBlob {
    return new ExternalBlob({ bytes }, onProgress);
  }

  async getBytes(): Promise<Uint8Array> {
    if (this.bytes) return this.bytes;
    if (this.url) {
      const res = await fetch(this.url);
      const buffer = await res.arrayBuffer();
      return new Uint8Array(buffer);
    }
    return new Uint8Array();
  }

  getURL(): string | undefined {
    return this.url;
  }
}

export async function createActor(
  _canisterId: string,
  _uploadFile?: (file: ExternalBlob) => Promise<Uint8Array>,
  _downloadFile?: (bytes: Uint8Array) => Promise<ExternalBlob>,
  _options?: CreateActorOptions,
): Promise<backendInterface> {
  return {} as backendInterface;
}
