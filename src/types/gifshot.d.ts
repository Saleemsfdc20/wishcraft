declare module "gifshot" {
  export interface GIFOptions {
    images?: string[] | HTMLCanvasElement[];
    gifWidth?: number;
    gifHeight?: number;
    interval?: number;
    numFrames?: number;
    frameDuration?: number;
    filter?: string;
    sampleInterval?: number;
    numWorkers?: number;
    keepCameraOn?: boolean;
    cameraZoomPx?: number;
    video?: string[];
    webcam?: any;
    text?: string;
    fontWeight?: string;
    fontSize?: string;
    fontFamily?: string;
    fontColor?: string;
    textAlign?: string;
    textBaseline?: string;
    textXCoordinate?: number;
    textYCoordinate?: number;
    progressCallback?: (captureProgress: number) => void;
    saveRenderingContexts?: boolean;
  }

  export interface GIFResult {
    error: boolean;
    errorCode: string;
    errorMsg: string;
    image: string;
    cameraStream: any;
  }

  export function createGIF(
    options: GIFOptions,
    callback: (obj: GIFResult) => void
  ): void;
}
