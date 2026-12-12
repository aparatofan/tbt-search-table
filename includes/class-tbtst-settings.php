<?php
/**
 * The Settings tab's values, with their defaults.
 *
 * Categories are stored by term ID (the checkboxes). Until the settings are
 * first saved, the defaults are matched to the site's categories by name.
 *
 * Icons (0.2.0): cat_icons maps TBTST_Format::cat_key( name ) to an image
 * URL, level_icons maps A1…C2 to one. Until they are first saved, the
 * defaults below are used.
 */

defined( 'ABSPATH' ) || exit;

class TBTST_Settings {

	const OPTION = 'tbtst_settings';

	/** The 23 lesson categories with banner icons (the approved prototype). */
	const DEFAULT_LESSON_CATEGORIES = array(
		'Better communicator', 'Better writer', 'Business English', 'Culture', 'English grammar',
		'Entertain Yourself', 'Everyday English', 'Health and fitness', 'How to learn', 'How to say it 1',
		'How to say it 3', 'Learn from TED', 'Learn more words', 'Man and Society', 'Personal productivity',
		'Science stuff', 'Surprise me', 'Talking Picture', 'Tests and Quizzes', 'The arts',
		'Travel and nature', 'What do you think', 'Wise quotes',
	);

	const DEFAULT_NEVER = array( 'darmowa lekcja' );

	const DEFAULT_EXTRAS = array( 'Language Games', 'Mind-maps' );

	const DEFAULT_MD_HOSTS = array( 'multidecker.com', 'squarewords.arturdelura.com' );

	const DEFAULT_SKIP = array( 'Handouts', 'Handout', 'Video Library', 'Audio library', 'Articles' );

	/** Default category icons, by name (matched by cat_key). Drill's comes from TBTD_URL. */
	const DEFAULT_CAT_ICONS = array(
		'Learn more words'      => 'https://thebluetree.pl/wp-content/uploads/2021/02/LE-LMW-150.png',
		'HBR'                   => 'https://thebluetree.pl/wp-content/uploads/2026/08/tbt_hbr_150.png',
		'Talking Picture'       => 'https://thebluetree.pl/wp-content/uploads/2026/07/tbt_tp_150.png',
		'Health and fitness'    => 'https://thebluetree.pl/wp-content/uploads/2021/02/GI-Health-and-fitness-150.png',
		'What do you think'     => 'https://thebluetree.pl/wp-content/uploads/2021/02/GI-Opinion-150.png',
		'Surprise me'           => 'https://thebluetree.pl/wp-content/uploads/2020/04/icon_surprise_colour.svg',
		'Culture'               => 'https://thebluetree.pl/wp-content/uploads/2020/05/icon_culture_colour.png',
		'Entertain Yourself'    => 'https://thebluetree.pl/wp-content/uploads/2020/03/icon_entertain_yourself_colour.png',
		'Wise quotes'           => 'https://thebluetree.pl/wp-content/uploads/2020/03/icon_quotes_colour.png',
		'Everyday English'      => 'https://thebluetree.pl/wp-content/uploads/2020/05/icon_everyday_english_colour.png',
		'Tests and Quizzes'     => 'https://thebluetree.pl/wp-content/uploads/2021/12/icon-tests-and-quizzes.png',
		'Test'                  => 'https://thebluetree.pl/wp-content/uploads/2021/12/icon-tests-and-quizzes.png',
		'Science stuff'         => 'https://thebluetree.pl/wp-content/uploads/2020/03/icon_science_colour.png',
		'Personal productivity' => 'https://thebluetree.pl/wp-content/uploads/2020/03/icon_personal_productivity_colour.png',
		'How to learn'          => 'https://thebluetree.pl/wp-content/uploads/2020/03/icon_learn_from_TED_colour.png',
		'The arts'              => 'https://thebluetree.pl/wp-content/uploads/2020/03/icon_arts_colour.png',
		'Travel and nature'     => 'https://thebluetree.pl/wp-content/uploads/2020/03/icon_travel_colour.png',
		'Better writer'         => 'https://thebluetree.pl/wp-content/uploads/2020/03/icon_better_writer_colour.png',
		'Man and Society'       => 'https://thebluetree.pl/wp-content/uploads/2021/02/icon-man-and-society.png',
		'Better communicator'   => 'https://thebluetree.pl/wp-content/uploads/2020/03/icon_better_communicator_colour.png',
		'How to say it 1'       => 'https://thebluetree.pl/wp-content/uploads/2026/08/tbt_htsi_Asset-5150.png',
		'How to say it 3'       => 'https://thebluetree.pl/wp-content/uploads/2026/08/tbt_htsi_Asset-5150.png',
		'Lucy'                  => 'https://thebluetree.pl/wp-content/uploads/2024/10/Asset-178.svg',
		'Multidecker'           => 'https://thebluetree.pl/wp-content/uploads/2020/04/Multidecker-Fiszki.svg',
		'Mind-maps'             => 'https://thebluetree.pl/wp-content/uploads/2020/04/mind-map_icon2.svg',
		'Language Games'        => 'https://thebluetree.pl/wp-content/uploads/2020/04/products-games.svg',
		'Swipe'                 => 'https://thebluetree.pl/wp-content/uploads/2026/08/tbt_swipe_svg.svg',
	);

	/** Default level icons. C2's file name is a guess (see docs/SPEC-0.2.0.md). */
	const DEFAULT_LEVEL_ICONS = array(
		'A1' => 'https://thebluetree.pl/wp-content/uploads/2020/01/cef-a1.png',
		'A2' => 'https://thebluetree.pl/wp-content/uploads/2020/01/cef-a2.png',
		'B1' => 'https://thebluetree.pl/wp-content/uploads/2020/01/cef-b1.png',
		'B2' => 'https://thebluetree.pl/wp-content/uploads/2020/01/cef-b2.png',
		'C1' => 'https://thebluetree.pl/wp-content/uploads/2020/01/cef-c1.png',
		'C2' => 'https://thebluetree.pl/wp-content/uploads/2020/01/cef-c2.png',
	);

	/** @var array|null */
	private static $cache = null;

	/**
	 * All settings, defaults filled in.
	 *
	 * @return array lesson_cats int[], never_cats int[], extra_cats string[], md_hosts string[], skip_cats string[],
	 *               cat_icons array cat_key => url, level_icons array level => url, saved bool
	 */
	public static function get() {
		if ( null !== self::$cache ) {
			return self::$cache;
		}
		$stored = get_option( self::OPTION, null );
		$saved  = is_array( $stored );
		$stored = $saved ? $stored : array();

		self::$cache = array(
			'lesson_cats' => isset( $stored['lesson_cats'] ) ? array_map( 'intval', (array) $stored['lesson_cats'] ) : self::ids_by_name( self::DEFAULT_LESSON_CATEGORIES ),
			'never_cats'  => isset( $stored['never_cats'] ) ? array_map( 'intval', (array) $stored['never_cats'] ) : self::ids_by_name( self::DEFAULT_NEVER ),
			'extra_cats'  => isset( $stored['extra_cats'] ) ? array_values( (array) $stored['extra_cats'] ) : self::DEFAULT_EXTRAS,
			'md_hosts'    => isset( $stored['md_hosts'] ) ? array_values( (array) $stored['md_hosts'] ) : self::DEFAULT_MD_HOSTS,
			'skip_cats'   => isset( $stored['skip_cats'] ) ? array_values( (array) $stored['skip_cats'] ) : self::DEFAULT_SKIP,
			'cat_icons'   => isset( $stored['cat_icons'] ) ? self::test_cat_icons( self::clean_cat_icons( $stored['cat_icons'] ) ) : self::default_cat_icons(),
			'level_icons' => isset( $stored['level_icons'] ) ? self::clean_level_icons( $stored['level_icons'] ) : self::DEFAULT_LEVEL_ICONS,
			'saved'       => $saved,
		);
		return self::$cache;
	}

	/**
	 * Validate and store. Term IDs that are not categories are dropped.
	 * The option is rebuilt from scratch, so cat_icons and level_icons are
	 * always written: from $in, or the current values when $in has none.
	 *
	 * @param array $in Raw values. cat_icons: name (or cat_key) => url; level_icons: level => url.
	 * @return array The stored settings.
	 */
	public static function save( array $in ) {
		$valid = array_map( 'intval', (array) get_terms( array( 'taxonomy' => 'category', 'hide_empty' => false, 'fields' => 'ids' ) ) );
		$ids   = static function ( $v ) use ( $valid ) {
			$v = array_unique( array_map( 'intval', is_array( $v ) ? $v : array() ) );
			return array_values( array_intersect( $v, $valid ) );
		};
		$text  = static function ( $v ) {
			return TBTST_Format::lines( is_array( $v ) ? implode( "\n", $v ) : (string) $v );
		};

		$hosts = array();
		foreach ( $text( $in['md_hosts'] ?? '' ) as $h ) {
			$h = preg_replace( '#^[a-z]+://#i', '', $h );
			$h = TBTST_Format::host( strtok( (string) $h, '/' ) );
			if ( '' !== $h ) {
				$hosts[ $h ] = $h;
			}
		}

		$extras = array();
		foreach ( $text( $in['extra_cats'] ?? '' ) as $e ) {
			$extras[] = sanitize_text_field( $e );
		}

		$now = self::get();

		$data = array(
			'lesson_cats' => $ids( $in['lesson_cats'] ?? array() ),
			'never_cats'  => $ids( $in['never_cats'] ?? array() ),
			'extra_cats'  => array_values( array_filter( $extras, 'strlen' ) ),
			'md_hosts'    => array_values( $hosts ),
			'skip_cats'   => array_map( 'sanitize_text_field', $text( $in['skip_cats'] ?? '' ) ),
			'cat_icons'   => isset( $in['cat_icons'] ) ? self::merge_cat_icons( $now['cat_icons'], $in['cat_icons'] ) : $now['cat_icons'],
			'level_icons' => self::clean_level_icons( $in['level_icons'] ?? $now['level_icons'] ),
		);
		update_option( self::OPTION, $data, false );
		self::$cache = null;
		return self::get();
	}

	/**
	 * Category term IDs whose names match (by cat_key).
	 *
	 * @param array $names Category names.
	 * @return int[]
	 */
	private static function ids_by_name( array $names ) {
		$want = array();
		foreach ( $names as $n ) {
			$want[ TBTST_Format::cat_key( $n ) ] = true;
		}
		$ids   = array();
		$terms = get_terms( array( 'taxonomy' => 'category', 'hide_empty' => false ) );
		foreach ( is_array( $terms ) ? $terms : array() as $t ) {
			if ( isset( $want[ TBTST_Format::cat_key( $t->name ) ] ) ) {
				$ids[] = (int) $t->term_id;
			}
		}
		return $ids;
	}

	/**
	 * The icon URL for a category, or ''.
	 *
	 * @param string $name Category name.
	 * @return string
	 */
	public static function cat_icon( $name ) {
		$icons = self::get()['cat_icons'];
		$k     = TBTST_Format::cat_key( $name );
		return isset( $icons[ $k ] ) ? (string) $icons[ $k ] : '';
	}

	/**
	 * The icon URL for a level, or ''.
	 *
	 * @param string $level A1…C2.
	 * @return string
	 */
	public static function level_icon( $level ) {
		$icons = self::get()['level_icons'];
		$l     = TBTST_Format::valid_level( $level );
		return isset( $icons[ $l ] ) ? (string) $icons[ $l ] : '';
	}

	/**
	 * The default category icons, keyed by cat_key, with Drill's own icon
	 * when Translation Drill is active.
	 *
	 * @return array
	 */
	private static function default_cat_icons() {
		$map = self::DEFAULT_CAT_ICONS;
		if ( defined( 'TBTD_URL' ) ) {
			$map['Drill'] = TBTD_URL . 'assets/img/drill-icon.svg';
		}
		return self::clean_cat_icons( $map );
	}

	/**
	 * Supply the new test icon to existing installations as well as fresh ones.
	 * Preserve custom URLs and all unrelated category settings.
	 */
	private static function test_cat_icons( array $icons ) {
		foreach ( array( 'Tests and Quizzes', 'Test' ) as $name ) {
			$key = TBTST_Format::cat_key( $name );
			if ( empty( $icons[ $key ] ) || 'https://thebluetree.pl/wp-content/uploads/2020/05/icon_test_your_english_colour.png' === $icons[ $key ] ) {
				$icons[ $key ] = self::DEFAULT_CAT_ICONS[ $name ];
			}
		}
		return $icons;
	}

	/**
	 * The Settings screen lists only the categories that exist now. Icons
	 * for any other name (How to say it 1 / 3 until those categories exist)
	 * are kept, and the screen's values replace the rest.
	 *
	 * @param array $now Current cat_key => url.
	 * @param mixed $in  Submitted name => url.
	 * @return array
	 */
	private static function merge_cat_icons( array $now, $in ) {
		$listed = array();
		foreach ( TBTST_Rows::category_names() as $name ) {
			$listed[ TBTST_Format::cat_key( $name ) ] = true;
		}
		$out = array_diff_key( $now, $listed );
		$new = self::clean_cat_icons( $in );
		foreach ( is_array( $in ) ? $in : array() as $name => $url ) {
			$k = TBTST_Format::cat_key( $name );
			unset( $out[ $k ] );
			if ( isset( $new[ $k ] ) ) {
				$out[ $k ] = $new[ $k ];
			}
		}
		return $out;
	}

	/**
	 * @param mixed $map name or cat_key => url.
	 * @return array cat_key => url, empty and non-http(s) values dropped.
	 */
	private static function clean_cat_icons( $map ) {
		$out = array();
		foreach ( is_array( $map ) ? $map : array() as $name => $url ) {
			$k   = TBTST_Format::cat_key( $name );
			$url = self::clean_url( $url );
			if ( '' !== $k && '' !== $url ) {
				$out[ $k ] = $url;
			}
		}
		return $out;
	}

	/**
	 * @param mixed $map level => url.
	 * @return array A1…C2 => url, in level order, empty values dropped.
	 */
	private static function clean_level_icons( $map ) {
		$in = array();
		foreach ( is_array( $map ) ? $map : array() as $level => $url ) {
			$l = TBTST_Format::valid_level( $level );
			if ( '' !== $l ) {
				$in[ $l ] = self::clean_url( $url );
			}
		}
		$out = array();
		foreach ( TBTST_Format::LEVELS as $l ) {
			if ( ! empty( $in[ $l ] ) ) {
				$out[ $l ] = $in[ $l ];
			}
		}
		return $out;
	}

	/**
	 * @param mixed $url URL.
	 * @return string An http(s) URL, or ''.
	 */
	private static function clean_url( $url ) {
		$url = is_string( $url ) ? trim( $url ) : '';
		return '' === $url ? '' : (string) esc_url_raw( $url, array( 'http', 'https' ) );
	}
}
