import * as Leaflet from 'leaflet';
import type { Collection } from './types/data';

export class BottomMap {
	actionsContainer: HTMLDivElement = document.querySelector('.actions-container') as HTMLDivElement;
	confirmButton: HTMLButtonElement = document.querySelector('.confirm-button') as HTMLButtonElement;
	nextRoundButton: HTMLButtonElement = document.querySelector('.next-game-button') as HTMLButtonElement;

	private state: 'after-round' | 'in-round' = 'in-round'
	map: Leaflet.Map;
	guessMarker: Leaflet.Marker;
	photoMaker: Leaflet.Marker;
	distanceLine: Leaflet.Polyline;

	onConfirm?: () => void;
	onNextRound?: () => void;

	constructor(options: { map: Leaflet.Map, onConfirm?: () => void, onNextRound?: () => void; }) {
		const { map, onConfirm, onNextRound } = options;
		this.map = map;
		this.onConfirm = onConfirm;
		this.onNextRound = onNextRound;

		this.guessMarker = Leaflet.marker({ lat: 0, lng: 0 }, { opacity: 0 }).addTo(this.map);
		this.photoMaker = Leaflet.marker({ lat: 0, lng: 0 }, { opacity: 0 }).addTo(this.map);
		this.distanceLine = Leaflet.polyline([[0, 0], [0, 0]], { color: 'red', opacity: 0 }).addTo(this.map);

		Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
			maxZoom: 19,
			noWrap: true,
			attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
		}).addTo(this.map);

		this.initEvents()
	}

	initEvents() {
		this.map.on('click', e => {
			if(this.state === 'after-round') return;
			this.confirmButton.disabled = false;
			this.setGuessMarkerPos(e.latlng);
		});

		this.confirmButton.addEventListener('click', () => this.onConfirm?.());
		this.nextRoundButton.addEventListener('click', () => this.onNextRound?.());
	}

	setGuessMarkerPos(pos: { lat: number, lng: number }) {
		this.guessMarker.setLatLng(pos).setOpacity(1);
	}


	setupRound(collection: Collection) {
		this.state = 'in-round';
		this.actionsContainer.setAttribute('data-state', this.state);
		this.nextRoundButton.hidden = true;
		this.confirmButton.disabled = true;
		this.confirmButton.hidden = false;

		this.guessMarker.setOpacity(0);
		this.photoMaker.setOpacity(0).setLatLng(collection.position);
		this.distanceLine.setStyle({ opacity: 0 }).closePopup();
	}

	endRound(isLastRound: boolean = false) {
		const guessPos = this.guessMarker.getLatLng();
		const photoPos = this.photoMaker.getLatLng();

		this.state = 'after-round';
		this.actionsContainer.setAttribute('data-state', this.state);
		this.distanceLine.setLatLngs([ guessPos, photoPos]);
		this.map.flyToBounds( Leaflet.latLngBounds(guessPos, photoPos), { animate: true, duration: 1, padding: Leaflet.point(10, 10) } );

		this.photoMaker.setOpacity(1);
		this.distanceLine.setStyle({ opacity: 1 });
		this.confirmButton.hidden = true;
		this.nextRoundButton.hidden = false;

		const distance = guessPos.distanceTo(photoPos) / 1000;
		this.distanceLine
			.bindPopup(`You were ${distance.toFixed(0)}km off`)
			.openPopup();

		this.nextRoundButton.textContent = isLastRound
			? 'See Results'
			: 'Next Round';
	}
}