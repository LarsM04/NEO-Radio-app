<?php
// De video's van het YouTube-kanaal van NEO Radio, voor Live kijken in de app (ontwerp iPhone · 4).
// De app kan YouTube niet zelf uitlezen (de browser blokkeert dat), dus WordPress doet het.
//
//   GET /wp-json/neo/v1/video
//   { live: true|false, video: { id, titel, datum }, terugkijken: [ { id, titel, datum }, ... ] }
//
// video is de uitzending die nu live is, of anders de nieuwste video. terugkijken zijn de video's daarna.

defined( 'ABSPATH' ) || exit;

// Kanaal-id van youtube.com/@NEORadio-nl.
const NEO_LS_YOUTUBE_KANAAL = 'UCDqyQK1dUdiyewmX5jcNlgQ';

add_action( 'rest_api_init', 'neo_ls_video_route_registreren' );

function neo_ls_video_route_registreren() {
	register_rest_route(
		'neo/v1',
		'/video',
		array(
			'methods'             => 'GET',
			'callback'            => 'neo_ls_rest_video',
			'permission_callback' => '__return_true',
		)
	);
}

function neo_ls_rest_video() {
	// Eigen sleutel per versie, zodat na een update geen antwoord van de vorige versie uit de cache komt.
	$sleutel  = 'neo_ls_video_' . NEO_LS_VERSIE;
	$antwoord = get_transient( $sleutel );

	if ( false === $antwoord ) {
		$videos = neo_ls_videos( NEO_LS_YOUTUBE_KANAAL );
		if ( is_wp_error( $videos ) ) {
			return $videos;
		}
		$live_id  = defined( 'NEO_LS_YOUTUBE_SLEUTEL' )
			? neo_ls_live_id_api( $videos, NEO_LS_YOUTUBE_SLEUTEL )
			: neo_ls_live_id( NEO_LS_YOUTUBE_KANAAL );
		$antwoord = neo_ls_video_antwoord( $videos, $live_id );
		// Vijf minuten bewaren, zodat niet elke bezoeker YouTube aanroept.
		set_transient( $sleutel, $antwoord, 5 * MINUTE_IN_SECONDS );
	}

	return neo_ls_antwoord( $antwoord );
}

/**
 * Zet de lijst en de live-uitzending om in het antwoord voor de app.
 */
function neo_ls_video_antwoord( $videos, $live_id ) {
	$video = $videos[0];
	if ( $live_id ) {
		$video = array(
			'id'    => $live_id,
			'titel' => 'NEO Radio live',
			'datum' => gmdate( 'c' ),
		);
		// Staat de uitzending al in de feed, neem dan die titel en datum.
		foreach ( $videos as $v ) {
			if ( $v['id'] === $live_id ) {
				$video = $v;
			}
		}
	}

	$terugkijken = array_values(
		array_filter( $videos, fn( $v ) => $v['id'] !== $video['id'] )
	);

	return array(
		'live'        => (bool) $live_id,
		'video'       => $video,
		'terugkijken' => array_slice( $terugkijken, 0, 10 ),
	);
}

/**
 * Leest de RSS-feed van het kanaal: de laatste 15 video's, nieuwste bovenaan.
 */
function neo_ls_videos( $kanaal ) {
	$fout = new WP_Error( 'neo_ls_geen_video', 'De video\'s van YouTube zijn nu niet op te halen.', array( 'status' => 502 ) );

	$antwoord = wp_remote_get(
		'https://www.youtube.com/feeds/videos.xml?channel_id=' . $kanaal,
		array( 'timeout' => 10 )
	);
	if ( is_wp_error( $antwoord ) || 200 !== wp_remote_retrieve_response_code( $antwoord ) ) {
		return $fout;
	}

	libxml_use_internal_errors( true );
	$feed = simplexml_load_string( wp_remote_retrieve_body( $antwoord ) );
	if ( ! $feed ) {
		return $fout;
	}

	$videos = array();
	foreach ( $feed->entry as $entry ) {
		$id = (string) $entry->children( 'http://www.youtube.com/xml/schemas/2015' )->videoId;
		if ( preg_match( '/^[\w-]{11}$/', $id ) ) {
			$videos[] = array(
				'id'    => $id,
				'titel' => (string) $entry->title,
				'datum' => (string) $entry->published,
			);
		}
	}

	return $videos ? $videos : $fout;
}

/**
 * De video-id van de uitzending die nu live is, of null, via de YouTube Data API.
 * Een geplande uitzending staat al in de feed, dus de nieuwste 5 video's zijn genoeg.
 * Kost 1 eenheid per keer (gratis: 10.000 per dag); met de cache van 5 minuten is dat 288 per dag.
 * De sleutel staat in wp-config.php: define( 'NEO_LS_YOUTUBE_SLEUTEL', '...' ); nooit in de repo.
 */
function neo_ls_live_id_api( $videos, $sleutel ) {
	$ids      = implode( ',', array_column( array_slice( $videos, 0, 5 ), 'id' ) );
	$antwoord = wp_remote_get(
		'https://www.googleapis.com/youtube/v3/videos?part=snippet&id=' . $ids . '&key=' . rawurlencode( $sleutel ),
		array( 'timeout' => 10 )
	);
	if ( is_wp_error( $antwoord ) || 200 !== wp_remote_retrieve_response_code( $antwoord ) ) {
		return null;
	}

	return neo_ls_live_uit_api( json_decode( wp_remote_retrieve_body( $antwoord ), true ) );
}

/**
 * Haalt uit het antwoord van videos.list de id van de video die nu live is.
 */
function neo_ls_live_uit_api( $data ) {
	foreach ( $data['items'] ?? array() as $item ) {
		if ( 'live' === ( $item['snippet']['liveBroadcastContent'] ?? '' ) ) {
			return $item['id'];
		}
	}
	return null;
}

/**
 * De video-id van de uitzending die nu live is, of null. Alleen gebruikt zonder API-sleutel.
 * Werkt vanaf een laptop, maar niet op de testsite: YouTube geeft servers daar een andere pagina (2 december).
 * shortcut: leest de pagina youtube.com/channel/.../live, omdat de feed niet zegt wat live is.
 * Verandert YouTube die pagina, dan geeft dit null en toont de app de nieuwste video zonder LIVE-label.
 * Echt oplossen kan met de YouTube Data API (search.list met eventType=live), maar die vraagt een API-sleutel.
 */
function neo_ls_live_id( $kanaal ) {
	$antwoord = wp_remote_get(
		'https://www.youtube.com/channel/' . $kanaal . '/live',
		array(
			'timeout' => 10,
			// Zonder dit stuurt YouTube servers in Europa naar de cookiemelding.
			'cookies' => array( 'SOCS' => 'CAI' ),
		)
	);
	if ( is_wp_error( $antwoord ) || 200 !== wp_remote_retrieve_response_code( $antwoord ) ) {
		return null;
	}

	$html = wp_remote_retrieve_body( $antwoord );
	// Live: de pagina wijst naar een video (niet naar het kanaal) en die video is live, niet alleen gepland.
	if ( false === strpos( $html, '"isLive":true' )
		|| ! preg_match( '#<link rel="canonical" href="https://www\.youtube\.com/watch\?v=([\w-]{11})"#', $html, $treffer ) ) {
		return null;
	}

	return $treffer[1];
}
