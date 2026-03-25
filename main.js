import './style.css';
import { Map, Overlay, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import GeoJSON from 'ol/format/GeoJSON.js';
import { fromLonLat } from 'ol/proj';
import { Icon, Style, Stroke } from 'ol/style.js';

const pekanbaru= new VectorLayer({
  background: '#1a2b39',
  source: new VectorSource({
    url: 'data/Administrative_Pekanbaru.json',
    format: new GeoJSON(),
  }),
  style: {
    'fill-color': [
      'interpolate',
      ['linear'],
      ['get', 'FID'],
      1,
      '#ffff33',
      13,
      '#3358ff',
    ],
  },
});

const sport = new VectorLayer({
  source: new VectorSource({
    format: new GeoJSON(),
    url: 'data/SportGIS.json'
  }),
  style: new Style({
    image: new Icon(({
      anchor: [0.5, 46],
      anchorXUnits: 'flaticon',
      anchorYUnits: 'pixels',
      src: 'icon/icSport.png',
      width: 32,
      height: 32
    }))
  })
});

const container = document.getElementById('popup');
const content_element = document.getElementById('popup-content');
const closer = document.getElementById('popup-closer');

const overlay = new Overlay({
  element: container,
  autoPan: {
    animation: {
      duration: 250,
    },
  },
  stopEvent: false
});

const map = new Map({
  target: 'map',
  overlays: [overlay],
  layers: [
    new TileLayer({
      source: new OSM()
    }), pekanbaru, sport
  ],
  view: new View({
    center: fromLonLat([101.4476, 0.5071]),
    zoom: 11,
  }),
});

const popup = new Overlay({
  element: document.getElementById('popup'),
  positioning: 'top-center',
  stopEvent: false,
  offset: [0, -15]
});

map.addOverlay(popup);

map.on('singleclick', function (evt) {
  const feature = map.forEachFeatureAtPixel(evt.pixel, function (feat) {
    return feat;
  });
  
  if(feature) {
    const coordinates = feature.getGeometry().getCoordinates();

    let content = '<h5>'+feature.get('Nama_Tempa') + '</h5>' +
                  '<p>Alamat: ' + feature.get('Alamat') +
                  '<br>Fasilitas: ' + feature.get('Fasilitas') +
                  '<br>Waktu Buka: ' + feature.get('Open') + '-' + feature.get('Close')
                  '/p>';
    document.getElementById('popup-content').innerHTML = content;
    popup.setPosition(coordinates);
  } else {
    popup.setPosition(undefined);
  }
});

const featureOverlay = new VectorLayer({
  source: new VectorSource(),
  map: map,
  style: {
    'stroke-color': 'rgba(255, 255, 255, 0.7)',
    'stroke-width': 2,
  },
});

let highlight;

const highlightFeature = function (pixel) {
  const feature = map.forEachFeatureAtPixel(pixel, function (feature) {
    return feature;
  });
  if (feature !== highlight) {
    if (highlight) {
      featureOverlay.getSource().removeFeature(highlight);
    }
    if (feature) {
      featureOverlay.getSource().addFeature(feature)
        ;
    }
    highlight = feature;
  }
};
const displayFeatureInfo = function (pixel) {
  const feature = map.forEachFeatureAtPixel(pixel, function (feat) {
    return feat;
  });
  const info = document.getElementById('info');
  if (feature) {
    info.innerHTML = feature.get('NAMOBJ') || '&nbsp;';
  } else {
    info.innerHTML = '&nbsp;';
  }
};

map.on('pointermove', function (evt) {
  if (evt.dragging) {
    popup.setPosition(undefined);
  }
    const pixel = map.getEventPixel(evt.originalEvent)
      ;
    highlightFeature(pixel);
    displayFeatureInfo(pixel);
});

const polygonLayerCheckbox = document.getElementById('polygon');
const pointLayerCheckbox = document.getElementById('point');
polygonLayerCheckbox.addEventListener('change', function () {
  pekanbaru.setVisible(polygonLayerCheckbox.checked);
});
pointLayerCheckbox.addEventListener('change', function () {
  sport.setVisible(pointLayerCheckbox.checked);
});

closer.onclick = function () {
  overlay.setPosition(undefined);
  closer.blur();
  return false;
};

