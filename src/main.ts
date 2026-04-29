import './style.css';
import '@panoramax/web-viewer/build/index.css';

//@ts-ignore
import * as Panoramax from '@panoramax/web-viewer';
import * as Leaflet from 'leaflet'; 


class App {
    appElement: HTMLDivElement = document.querySelector('#app') as HTMLDivElement;
    map: Leaflet.Map;
    photoViewer: any;

    constructor() {
        this.map = Leaflet.map('map').setView([48.86179, 2.3478260], 12);

        Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(this.map);

        this.fetchCollection().then(data => {
            console.log(data);
            const response = data.features[0];
            console.log(data.features[0]);

            let pickedData = {
                picture: response.id,
                sequence: response.collection,
                position: {
                    lat: response.geometry.coordinates[0],
                    lng: response.geometry.coordinates[1]
                }
            }

            this.createPhotoViewer(pickedData.picture, pickedData.sequence)
        })
    }

    createPhotoViewer(picture: string, sequence?: string) {
        this.photoViewer = new Panoramax.PhotoViewer();

        const attributeMap = new Map<string, string | undefined>([
            ['endpoint', 'https://api.panoramax.xyz/api'],
            ['picture', picture],
            ['sequence', sequence],
            ['psv-options', "{ 'picturesNavigation': 'seq' }"],
            ['widgets', 'false'],
            ['url-parameters', 'false'],
        ]);
        attributeMap.forEach((value, key) => this.photoViewer[key] = value);

        this.appElement.appendChild(this.photoViewer);
        console.dir(this.photoViewer)
    }

    async fetchCollection() {

        //Lng: X, Lat: Y
        const bbox = {
            minLng: -4.636230,
            minLat: 42.795401,
            maxLng: 8.129883,
            maxLat: 50.999929,
        }

        let rawData = null;

        /* const randomPlace = {
            lng: this._randomInBetween(bbox.minLng, bbox.maxLng),
            lat: this._randomInBetween(bbox.minLat, bbox.maxLat)
        }

        const url = new URL('https://api.panoramax.xyz/api/search');
        url.searchParams.append('limit', '1');
        url.searchParams.append('bbox', `${bbox.minLng},${bbox.minLat},${bbox.maxLng},${bbox.maxLat}`) //France Bounding Box
        url.searchParams.append('place_position', `${randomPlace.lng},${randomPlace.lat}`);
        url.searchParams.append('place_distance', '0-100000');
        url.searchParams.append('filter', 'field_of_view = 360');

        const res = await fetch(url);
        const data = await res.json(); */

        while(rawData === null) {
            const randomPlace = {
                lng: this._randomInBetween(bbox.minLng, bbox.maxLng),
                lat: this._randomInBetween(bbox.minLat, bbox.maxLat)
            }

            const url = new URL('https://api.panoramax.xyz/api/search');
            url.searchParams.append('limit', '1');
            url.searchParams.append('bbox', `${bbox.minLng},${bbox.minLat},${bbox.maxLng},${bbox.maxLat}`) //France Bounding Box
            url.searchParams.append('place_position', `${randomPlace.lng},${randomPlace.lat}`);
            url.searchParams.append('place_distance', '0-100000');
            url.searchParams.append('filter', 'field_of_view = 360');

            const res = await fetch(url);
            rawData = await res.json();

            if (!Array.isArray(rawData.features) || !rawData.features.length) {
                rawData = null;
                console.warn('* fetched data was empty, retrying to fetch')
            }
        }

        return rawData;
    }


    private _randomInBetween(v1: number, v2: number) {
        return Math.random() * (v2 - v1) + v1;
    }
}


new App();