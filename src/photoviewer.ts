//@ts-ignore
import * as Panoramax from '@panoramax/web-viewer';
import '@panoramax/web-viewer/build/index.css';
import type { Collection } from './types/data';

export class PhotoViewer {
  parent: HTMLDivElement = document.querySelector('#app') as HTMLDivElement;
  viewerElement: any;

  set collection(collection: Collection) {
    const attributeMap = new Map<string, string | undefined>([
        ['picture', collection.picture],
        ['sequence', collection.sequence],
    ]);
    attributeMap.forEach((value, key) => this.viewerElement[key] = value);
  }

  constructor() {
    this.createPhotoViewer();
  }

  createPhotoViewer() {
    this.viewerElement = new Panoramax.PhotoViewer();

    const attributeMap = new Map<string, string | undefined>([
        ['endpoint', 'https://api.panoramax.xyz/api'],
        ['psv-options', "{ 'picturesNavigation': 'seq' }"],
        ['widgets', 'false'],
        ['url-parameters', 'false'],
    ]);
    attributeMap.forEach((value, key) => this.viewerElement[key] = value);

    this.parent.appendChild(this.viewerElement);
  }

  resetPhotoViewer() {
    console.log(this.collection);
  }

  /* setPhotoViewer(picture: string, sequence?: string) {
    const attributeMap = new Map<string, string | undefined>([
        ['picture', picture],
        ['sequence', sequence],
    ]);
    attributeMap.forEach((value, key) => this.viewerElement[key] = value);
  } */
}