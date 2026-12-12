<?php
/** Read-only test catalogue; never fetches questions or answer keys. */
defined( 'ABSPATH' ) || exit;

class TBTST_Tests {
	const CATEGORY = 525;

	/** The stable identity of a known activity embedded in a catalogue post. */
	public static function identity( $content, $url = '' ) {
		if ( preg_match( '/\[tbt_test\s+test\s*=\s*["\']?([a-z0-9_-]+)["\']?\s*\]/i', $content, $m ) ) {
			return 'tbt:' . strtolower( $m[1] );
		}
		if ( preg_match( '/\[(?:qsm|mlw_quizmaster)\s+quiz\s*=\s*["\']?([0-9]+)["\']?\s*\]/i', $content, $m ) ) {
			return 'qsm:' . $m[1];
		}
		return $url ? 'url:' . TBTST_Format::normalise_url( $url ) : '';
	}

	public static function area( $value ) {
		$key = TBTST_Format::fold( $value );
		return in_array( $key, array( 'grammar', 'vocabulary', 'functions' ), true ) ? ucfirst( $key ) : '';
	}

	/** Published catalogue posts are authoritative links (retain TBT Access). */
	public static function rows() {
		$out = array();
		$seen = array();
		$hidden = array();
		foreach ( TBTST_DB::all() as $r ) {
			if ( $r->hidden ) {
				$hidden[ $r->source . ':' . (int) $r->source_id ] = true;
			}
		}
		$posts = get_posts( array(
			'post_type' => 'post', 'post_status' => 'publish',
			'category__in' => array( self::CATEGORY ), 'numberposts' => -1,
			'orderby' => 'ID', 'order' => 'DESC',
		) );
		foreach ( $posts as $post ) {
			$id = (int) $post->ID;
			$identity = self::identity( $post->post_content, (string) get_post_meta( $id, '_tbtpub_url', true ) );
			if ( $identity && isset( $seen[ $identity ] ) ) {
				continue;
			}
			if ( $identity ) {
				$seen[ $identity ] = true;
			}
			if ( $post->post_password || isset( $hidden['lesson:' . $id] ) ) {
				continue;
			}
			$tags = wp_get_post_tags( $id, array( 'fields' => 'names' ) );
			$tags = is_array( $tags ) ? $tags : array();
			$area = (string) get_post_meta( $id, '_tbtpub_area', true );
			$level = (string) get_post_meta( $id, '_tbtpub_level', true );
			$metadata = (string) get_post_meta( $id, '_tbtpub_tags', true );
			if ( 0 === strpos( $identity, 'tbt:' ) ) {
				$test = class_exists( 'TBTTM_DB' ) ? TBTTM_DB::get_test_by_slug( substr( $identity, 4 ) ) : null;
				if ( ! $test || 'published' !== $test->status || isset( $hidden['test:' . (int) $test->id] ) ) {
					continue;
				}
				// Read live classification, even for posts published before this release.
				$area = $test->area ?? $area;
				$level = $test->level ?? $level;
				$metadata = $test->tags ?? $metadata;
			}
			$tags = TBTST_Format::split_tags( implode( ', ', array_merge( $tags, array( $metadata ) ) ) );
			if ( ! self::area( $area ) ) {
				foreach ( $tags as $tag ) {
					if ( self::area( $tag ) ) {
						$area = $tag;
						break;
					}
				}
			}
			$url = get_permalink( $post );
			if ( $url ) {
				$out[] = self::row( $post->post_title, $area, $tags, $level ?: TBTST_Format::cef_level( $tags ), $url );
			}
		}
		// Unlisted, class-specific or login-only tests must not be discovered
		// through a public catalogue. An explicitly published post is the
		// opt-in for those tests. Classified open standalone tests can be listed directly.
		if ( class_exists( 'TBTTM_DB' ) && class_exists( 'TBTTM_Urls' ) && defined( 'TBTTM_DB_VERSION' ) && version_compare( TBTTM_DB_VERSION, '1.2', '>=' ) ) {
			global $wpdb;
			$table = TBTTM_DB::tests_table();
			$tests = $wpdb->get_results( "SELECT id, slug, title, area, level, tags FROM {$table} WHERE status = 'published' AND access = 'open' AND (class_id IS NULL OR class_id = 0)" );
			foreach ( (array) $tests as $test ) {
				if ( ! self::area( $test->area ) || ! TBTST_Format::valid_level( $test->level ) || isset( $seen['tbt:' . $test->slug] ) || isset( $hidden['test:' . (int) $test->id] ) ) {
					continue;
				}
				$url = TBTTM_Urls::test_url( $test->slug );
				if ( $url ) {
					$out[] = self::row( $test->title, $test->area ?? '', TBTST_Format::split_tags( $test->tags ?? '' ), $test->level ?? '', $url );
				}
			}
		}
		return $out;
	}

	private static function row( $title, $area, array $tags, $level, $url ) {
		return array(
			'title' => TBTST_Sources::decode( $title ),
			'category' => self::area( $area ),
			'tags' => TBTST_Format::sort_tags( $tags ),
			'level' => TBTST_Format::valid_level( $level ),
			'url' => $url,
			'is_tool' => false,
		);
	}

	public static function is_test( array $row ) {
		return 'test' === $row['source']
			|| ( 'lesson' === $row['source'] && has_category( self::CATEGORY, $row['source_id'] ) )
			|| TBTST_Format::category_in( $row['category'], array( 'Test', 'Tests and Quizzes' ) );
	}
}
