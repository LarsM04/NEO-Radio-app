<?php
// De nieuwste video van het YouTube-kanaal van NEO Radio, voor Live kijken in de app.
// De app kan de feed van YouTube niet zelf ophalen (de browser blokkeert dat), dus WordPress doet het.
//
//   GET /wp-json/neo/v1/video   { id, titel, datum } van de nieuwste video (ook als die live is)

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
	$video = get_transient( 'neo_ls_video' );

	if ( false === $video ) {
		$video = neo_ls_nieuwste_video();
		if ( is_wp_error( $video ) ) {
			return $video;
		}
		// Vijf minuten bewaren, zodat niet elke bezoeker YouTube aanroept.
		set_transient( 'neo_ls_video', $video, 5 * MINUTE_IN_SECONDS );
	}

	return neo_ls_antwoord( $video );
}

/**
 * Leest de RSS-feed van het kanaal en geeft de bovenste (nieuwste) video terug.
 */
function neo_ls_nieuwste_video() {
	$fout = new WP_Error( 'neo_ls_geen_video', 'De video van YouTube is nu niet op te halen.', array( 'status' => 502 ) );

	$antwoord = wp_remote_get(
		'https://www.youtube.com/feeds/videos.xml?channel_id=' . NEO_LS_YOUTUBE_KANAAL,
		array( 'timeout' => 10 )
	);
	if ( is_wp_error( $antwoord ) || 200 !== wp_remote_retrieve_response_code( $antwoord ) ) {
		return $fout;
	}

	libxml_use_internal_errors( true );
	$feed = simplexml_load_string( wp_remote_retrieve_body( $antwoord ) );
	if ( ! $feed || ! isset( $feed->entry[0] ) ) {
		return $fout;
	}

	$nieuwste = $feed->entry[0];
	$id       = (string) $nieuwste->children( 'http://www.youtube.com/xml/schemas/2015' )->videoId;
	if ( ! preg_match( '/^[\w-]{11}$/', $id ) ) {
		return $fout;
	}

	return array(
		'id'    => $id,
		'titel' => (string) $nieuwste->title,
		'datum' => (string) $nieuwste->published,
	);
}
