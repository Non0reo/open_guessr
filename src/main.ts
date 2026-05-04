import { BottomMap } from './map_actions';
import { PhotoViewer } from './photoviewer';
import './style.css';
import type { Collection } from './types/data';

import * as Leaflet from 'leaflet';


class App {
	photoViewer: PhotoViewer = new PhotoViewer();
	bottomMap: BottomMap;

	totalRounds: number = 5;

	actualCollection?: Collection;
	collections?: Collection[];
	round: number = 0;

	constructor() {
		this.bottomMap = new BottomMap({
			map: Leaflet.map('map').setView([48.86179, 2.3478260], 12),
			onConfirm: () => this.stopRound(),
			onNextRound: () => this.startRound()
		});

		this.fetchCollections(this.totalRounds).then(data => {
			this.collections = Array<Collection>(data.length);

			for (let i = 0; i < data.length; i++) {
				const response = data[i].features[0];
				this.collections[i] = {
					picture: response.id,
					sequence: response.collection,
					position: {
						lat: response.geometry.coordinates[1],
						lng: response.geometry.coordinates[0]
					}
				}
			}

			this.updatePhotoView()
			this.startRound();
		});
		// this.createPhotoViewer('0c3f68dd-266f-4952-8613-c1867fe2982f');
		// this.startGame();
	}



	startRound() {
		if (!this.collections) {
			console.warn('* No Collections set, returning')
			return;
		};

		this.updatePhotoView();
		this.bottomMap.setupRound(this.actualCollection!)
	}

	stopRound() {
		this.round++;
		const isEndRound = this.round >= this.totalRounds
		this.bottomMap.endRound(isEndRound)
		
		if (!isEndRound) {
			this.updatePhotoView()
		};
		
	}

	updatePhotoView() {
		if (!this.collections) {
			console.warn('* No Collections set, returning')
			return;
		};
		
		this.actualCollection = this.collections[this.round];
		this.photoViewer.collection = this.actualCollection;
	}


	async fetchCollections(count: number): Promise<any[]> {

		//Lng: X, Lat: Y
		/* const bbox = { //France
			minLng: -4.636230,
			minLat: 42.795401,
			maxLng: 8.129883,
			maxLat: 50.999929,
		} */
		const bbox = { //World
			minLng: -180,
			minLat: -60,
			maxLng: 180,
			maxLat: 80,
		}

		let failledAttemps = 0;
		let finalArray: any[] = [];
		let rawData = null;

		while (rawData === null || finalArray.length < count) {
			const randomPlace = {
				lng: this._randomInBetween(bbox.minLng, bbox.maxLng),
				lat: this._randomInBetween(bbox.minLat, bbox.maxLat)
			}

			const url = new URL('https://api.panoramax.xyz/api/search');
			url.searchParams.append('limit', '1');
			url.searchParams.append('bbox', `${bbox.minLng},${bbox.minLat},${bbox.maxLng},${bbox.maxLat}`) //Bounding Box
			url.searchParams.append('place_position', `${randomPlace.lng},${randomPlace.lat}`);
			url.searchParams.append('place_distance', '0-1000000');
			url.searchParams.append('filter', 'field_of_view = 360');
			// console.log(url)

			const res = await fetch(url);
			rawData = await res.json();

			if (!Array.isArray(rawData.features) || !rawData.features.length) { //If no data is found
				rawData = null;
				failledAttemps++;
				// console.warn('* fetched data was empty, retrying to fetch')
			} else {
				finalArray.push(rawData);
			}
		}

		console.log(failledAttemps)
		return finalArray;
	}


	private _randomInBetween(v1: number, v2: number) {
		return Math.random() * (v2 - v1) + v1;
	}
}


window.addEventListener('DOMContentLoaded', () => new App());