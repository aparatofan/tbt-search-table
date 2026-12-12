/**
 * TBT Search Table: filters, sorting and paging on the VIP page.
 *
 * Rows come from the data-rows attribute: [title, category, tags[], level,
 * url, is_tool]. Icons come from data-icons: {c: {category: url}, l: {A1: url}}.
 * Every value is inserted as text, never as HTML; icon URLs are set through
 * img.src.
 */
( function () {
	'use strict';

	var LEVELS = [ 'A1', 'A2', 'B1', 'B2', 'C1', 'C2' ];
	var ACCENTS = /[̀-ͯ]/g;

	// Same as TBTST_Format::fold(): lower-case, no accents, ł → l, spaces collapsed.
	function fold( s ) {
		s = String( s == null ? '' : s ).toLowerCase().replace( /ł/g, 'l' );
		if ( s.normalize ) {
			s = s.normalize( 'NFD' ).replace( ACCENTS, '' );
		}
		return s.replace( /[\s ]+/g, ' ' ).trim();
	}

	// Same as TBTST_Format::initials(): skip and / & / the / of unless nothing
	// else is left; two words → first letters, one word → first two letters.
	var SKIP = [ 'and', '&', 'the', 'of' ];
	function initials( name ) {
		var s = String( name == null ? '' : name ).replace( /[\s\u00A0]+/g, ' ' ).trim();
		if ( ! s ) {
			return '';
		}
		var words = s.split( ' ' );
		var kept = words.filter( function ( w ) {
			return SKIP.indexOf( w.toLowerCase() ) < 0;
		} );
		if ( kept.length ) {
			words = kept;
		}
		var out = words.length > 1 ? Array.from( words[ 0 ] )[ 0 ] + Array.from( words[ 1 ] )[ 0 ] : Array.from( words[ 0 ] ).slice( 0, 2 ).join( '' );
		return out.toUpperCase();
	}

	var SVG = {
		down: '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
		left: '<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true" focusable="false"><path d="M8 1 2 6l6 5z" fill="currentColor"/></svg>',
		right: '<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true" focusable="false"><path d="M2 1l6 5-6 5z" fill="currentColor"/></svg>',
		globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
		chain: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'
	};

	// Static markup from SVG above only, never data.
	function icon( name ) {
		var t = document.createElement( 'template' );
		t.innerHTML = SVG[ name ];
		return t.content.firstChild;
	}

	// One open menu on the page, whichever table it belongs to.
	var closeOpen = null;

	function el( tag, cls, text ) {
		var e = document.createElement( tag );
		if ( cls ) {
			e.className = cls;
		}
		if ( text != null ) {
			e.textContent = text;
		}
		return e;
	}

	function sameSite( url ) {
		try {
			var u = new URL( url, location.href );
			return u.host.replace( /^www\./, '' ) === location.host.replace( /^www\./, '' );
		} catch ( e ) {
			return true;
		}
	}

	function init( root ) {
		var tests = root.getAttribute( 'data-mode' ) === 'tests';
		var raw;
		try {
			raw = JSON.parse( root.getAttribute( 'data-rows' ) || '[]' );
		} catch ( e ) {
			raw = [];
		}
		var icons;
		try {
			icons = JSON.parse( root.getAttribute( 'data-icons' ) || '{}' ) || {};
		} catch ( e ) {
			icons = {};
		}
		var catIcons = icons.c && typeof icons.c === 'object' ? icons.c : {};
		var lvlIcons = icons.l && typeof icons.l === 'object' ? icons.l : {};

		var rows = raw.map( function ( r ) {
			var tags = Array.isArray( r[ 2 ] ) ? r[ 2 ].map( String ) : [];
			return {
				title: String( r[ 0 ] || '' ),
				cat: String( r[ 1 ] || '' ),
				tags: tags,
				level: String( r[ 3 ] || '' ),
				url: String( r[ 4 ] || '' ),
				tool: !! r[ 5 ],
				fTitle: fold( r[ 0 ] ),
				fCat: fold( r[ 1 ] ),
				fTags: tags.map( fold ),
				fAll: fold( [ r[ 0 ], r[ 1 ], tags.join( ' ' ), r[ 3 ] ].join( ' ' ) )
			};
		} );

		var f = {};
		[ 'title', 'cat', 'tags', 'level', 'per', 'q' ].forEach( function ( k ) {
			f[ k ] = root.querySelector( '[data-f="' + k + '"]' );
		} );
		var tbody = root.querySelector( 'tbody' );
		var range = root.querySelector( '[data-r="range"]' );
		var pages = root.querySelector( '[data-r="pages"]' );
		var active = root.querySelector( '[data-r="active"]' );
		var heads = Array.prototype.slice.call( root.querySelectorAll( 'th' ) );
		var labels = heads.map( function ( th ) {
			return th.textContent.replace( /[↕↑↓]/g, '' ).trim();
		} );
		var st = { sort: 'title', dir: 1, page: 1 };

		// Category filter: only categories with a visible row, in two groups.
		( function fillCats() {
			if ( tests ) {
				[ 'Grammar', 'Vocabulary', 'Functions' ].forEach( function ( name ) { f.cat.appendChild( el( 'option', null, name ) ); } );
				return;
			}
			var lessons = {}, acts = {};
			rows.forEach( function ( r ) {
				if ( r.cat ) {
					( r.tool ? acts : lessons )[ r.cat ] = true;
				}
			} );
			[ [ 'Lessons', lessons ], [ 'Activities', acts ] ].forEach( function ( g ) {
				var names = Object.keys( g[ 1 ] ).sort( function ( a, b ) {
					return fold( a ) < fold( b ) ? -1 : fold( a ) > fold( b ) ? 1 : 0;
				} );
				if ( ! names.length ) {
					return;
				}
				var og = document.createElement( 'optgroup' );
				og.label = g[ 0 ];
				names.forEach( function ( n ) {
					og.appendChild( el( 'option', null, n ) );
				} );
				f.cat.appendChild( og );
			} );
		} )();

		function lvlRank( l ) {
			var i = LEVELS.indexOf( l );
			return i < 0 ? 99 : i;
		}

		function list() {
			var t = fold( f.title.value ), c = f.cat.value, g = fold( f.tags.value ), l = f.level.value, q = fold( f.q.value );
			var out = rows.filter( function ( r ) {
				return ( ! t || r.fTitle.indexOf( t ) > -1 ) &&
					( ! c || r.cat === c ) &&
					( ! g || r.fTags.some( function ( x ) { return x.indexOf( g ) > -1; } ) ) &&
					( ! l || r.level === l ) &&
					( ! q || r.fAll.indexOf( q ) > -1 );
			} );
			out.sort( function ( a, b ) {
				var A, B;
				if ( st.sort === 'level' ) {
					A = lvlRank( a.level );
					B = lvlRank( b.level );
				} else if ( st.sort === 'cat' ) {
					A = a.fCat;
					B = b.fCat;
				} else {
					A = a.fTitle;
					B = b.fTitle;
				}
				var c1 = ( A < B ? -1 : A > B ? 1 : 0 ) * st.dir;
				if ( c1 ) {
					return c1;
				}
				return a.fTitle < b.fTitle ? -1 : a.fTitle > b.fTitle ? 1 : 0;
			} );
			return out;
		}

		function td( i, cls ) {
			var c = el( 'td', cls );
			c.setAttribute( 'data-l', labels[ i ] || '' );
			return c;
		}

		function renderRows( slice ) {
			if ( ! menu.hidden ) {
				closeMenu();
			}
			tbody.textContent = '';
			if ( ! slice.length ) {
				var tr0 = el( 'tr', 'tbtst-empty' );
				var c0 = el( 'td', null, tests ? 'No tests match. Try fewer filters.' : 'No lessons or activities match. Try fewer filters.' );
				c0.colSpan = 5;
				tr0.appendChild( c0 );
				tbody.appendChild( tr0 );
				return;
			}
			slice.forEach( function ( r ) {
				var tr = el( 'tr' );
				var c1 = td( 0, 'tbtst-t' );
				var tt = el( 'span', 'tbtst-tt', r.title );
				tt.title = r.title;
				c1.appendChild( tt );
				var c2 = td( 1, 'tbtst-c-cat' );
				if ( tests && ! r.cat ) {
					c2.appendChild( el( 'span', 'tbtst-area', '—' ) );
				}
				if ( r.cat ) {
					c2.appendChild( tests ? el( 'span', 'tbtst-area', r.cat ) : catIcon( r.cat ) );
				}
				var c3 = td( 2, 'tbtst-c-tags' );
				if ( r.tags.length ) {
					c3.appendChild( tagLine( r.tags ) );
				}
				var c4 = td( 3, 'tbtst-c-lvl' );
				if ( r.level ) {
					c4.appendChild( lvlIcon( r.level ) );
				}
				var c5 = td( 4, 'tbtst-c-link' );
				if ( r.url ) {
					var b = el( 'button', 'tbtst-open', 'Open' );
					b.type = 'button';
					b.appendChild( document.createTextNode( ' ' ) );
					b.appendChild( icon( 'down' ) );
					b.setAttribute( 'aria-haspopup', 'menu' );
					b.setAttribute( 'aria-expanded', 'false' );
					b.setAttribute( 'aria-label', 'Open ' + r.title );
					b.tbtstRow = r;
					c5.appendChild( b );
				}
				[ c1, c2, c3, c4, c5 ].forEach( function ( c ) {
					tr.appendChild( c );
				} );
				tbody.appendChild( tr );
			} );
			Array.prototype.forEach.call( tbody.querySelectorAll( '.tbtst-tg' ), sync );
		}

		/* ---------- Icons ---------- */

		function badge( name ) {
			return el( 'span', 'tbtst-ini', initials( name ) );
		}

		// A wrapper with the name; the image, or fallback() when it has none or fails.
		function iconBox( cls, label, tip, url, w, fallback ) {
			var box = el( 'span', cls );
			box.setAttribute( 'role', 'img' );
			box.setAttribute( 'aria-label', label );
			box.title = tip;
			if ( ! url ) {
				box.appendChild( fallback() );
				box.classList.add( 'is-fallback' );
				return box;
			}
			var img = document.createElement( 'img' );
			img.alt = '';
			img.width = w;
			img.height = w;
			img.loading = 'lazy';
			img.decoding = 'async';
			img.addEventListener( 'error', function () {
				box.textContent = '';
				box.appendChild( fallback() );
				box.classList.add( 'is-fallback' );
			} );
			img.src = url;
			box.appendChild( img );
			return box;
		}

		function catIcon( cat ) {
			var url = Object.prototype.hasOwnProperty.call( catIcons, cat ) ? String( catIcons[ cat ] ) : '';
			return iconBox( 'tbtst-ico', cat, cat, url, 48, function () {
				return badge( cat );
			} );
		}

		function lvlIcon( l ) {
			var url = Object.prototype.hasOwnProperty.call( lvlIcons, l ) ? String( lvlIcons[ l ] ) : '';
			return iconBox( 'tbtst-cef', 'Level ' + l, 'CEF ' + l, url, 44, function () {
				return el( 'span', 'tbtst-lvl', l );
			} );
		}

		/* ---------- Tags: one line, scrolls sideways ---------- */

		function tagLine( tags ) {
			var wrap = el( 'div', 'tbtst-tg' );
			var prev = el( 'button', 'tbtst-tgb tbtst-tgb-l' );
			prev.type = 'button';
			prev.setAttribute( 'aria-label', 'Earlier tags' );
			prev.appendChild( icon( 'left' ) );
			var next = el( 'button', 'tbtst-tgb tbtst-tgb-r' );
			next.type = 'button';
			next.setAttribute( 'aria-label', 'More tags' );
			next.appendChild( icon( 'right' ) );
			var line = el( 'div', 'tbtst-tg-s' );
			tags.forEach( function ( x ) {
				var b = el( 'button', 'tbtst-tag', x );
				b.type = 'button';
				b.setAttribute( 'data-tag', x );
				line.appendChild( b );
			} );
			wrap.appendChild( prev );
			wrap.appendChild( line );
			wrap.appendChild( next );
			return wrap;
		}

		function sync( tg ) {
			var s = tg.querySelector( '.tbtst-tg-s' );
			if ( ! s ) {
				return;
			}
			tg.classList.toggle( 'more-l', s.scrollLeft > 2 );
			tg.classList.toggle( 'more-r', s.scrollLeft + s.clientWidth < s.scrollWidth - 2 );
		}

		tbody.addEventListener( 'scroll', function ( e ) {
			var t = e.target;
			if ( t && t.classList && t.classList.contains( 'tbtst-tg-s' ) ) {
				sync( t.parentNode );
			}
		}, true );
		if ( window.ResizeObserver ) {
			new ResizeObserver( function () {
				Array.prototype.forEach.call( tbody.querySelectorAll( '.tbtst-tg' ), sync );
			} ).observe( root.querySelector( '.tbtst-tbl' ) );
		}

		/* ---------- Open menu and toast (one each per table, on body) ---------- */

		var menu = el( 'div', 'tbtst-menu' );
		menu.setAttribute( 'role', 'menu' );
		menu.hidden = true;
		var mOpen = el( 'a', 'tbtst-mi' );
		mOpen.setAttribute( 'role', 'menuitem' );
		mOpen.appendChild( icon( 'globe' ) );
		mOpen.appendChild( document.createTextNode( 'Open link' ) );
		var mCopy = el( 'button', 'tbtst-mi' );
		mCopy.type = 'button';
		mCopy.setAttribute( 'role', 'menuitem' );
		mCopy.appendChild( icon( 'chain' ) );
		mCopy.appendChild( document.createTextNode( 'Copy link' ) );
		menu.appendChild( mOpen );
		menu.appendChild( mCopy );
		var toastEl = el( 'div', 'tbtst-toast' );
		toastEl.setAttribute( 'role', 'status' );
		document.body.appendChild( menu );
		document.body.appendChild( toastEl );

		var cur = null, curBtn = null, toastT = 0, openAt = [ 0, 0 ];

		function closeMenu() {
			menu.hidden = true;
			if ( curBtn ) {
				curBtn.setAttribute( 'aria-expanded', 'false' );
			}
			cur = null;
			curBtn = null;
			if ( closeOpen === closeMenu ) {
				closeOpen = null;
			}
		}

		function openMenu( b ) {
			if ( closeOpen ) {
				closeOpen();
			}
			cur = b.tbtstRow;
			curBtn = b;
			closeOpen = closeMenu;
			b.setAttribute( 'aria-expanded', 'true' );
			mOpen.href = cur.url;
			if ( sameSite( cur.url ) ) {
				mOpen.removeAttribute( 'target' );
				mOpen.removeAttribute( 'rel' );
			} else {
				mOpen.target = '_blank';
				mOpen.rel = 'noopener';
			}
			menu.hidden = false;
			openAt = [ window.pageXOffset, window.pageYOffset ];
			var r = b.getBoundingClientRect();
			var w = menu.offsetWidth, h = menu.offsetHeight;
			var vw = document.documentElement.clientWidth, vh = window.innerHeight;
			menu.style.left = Math.max( 8, Math.min( r.right - w, vw - w - 8 ) ) + 'px';
			var below = r.bottom + 6 + h <= vh || r.top - 6 - h < 0;
			menu.style.top = ( below ? r.bottom + 6 : r.top - 6 - h ) + 'px';
			mOpen.focus( { preventScroll: true } );
		}

		function say( msg ) {
			toastEl.textContent = msg;
			toastEl.classList.add( 'on' );
			clearTimeout( toastT );
			toastT = setTimeout( function () {
				toastEl.classList.remove( 'on' );
			}, 1800 );
		}

		function legacyCopy( text ) {
			var ta = document.createElement( 'textarea' );
			ta.value = text;
			ta.setAttribute( 'readonly', '' );
			ta.style.position = 'fixed';
			ta.style.top = '-1000px';
			ta.style.opacity = '0';
			document.body.appendChild( ta );
			ta.select();
			var ok = false;
			try {
				ok = document.execCommand( 'copy' );
			} catch ( e ) {
				ok = false;
			}
			document.body.removeChild( ta );
			return ok;
		}

		function copy( text ) {
			var done = function () {
				say( 'Link copied' );
			};
			var fallback = function () {
				if ( legacyCopy( text ) ) {
					done();
				} else {
					say( 'Couldn\u2019t copy the link' );
				}
			};
			if ( navigator.clipboard && navigator.clipboard.writeText ) {
				navigator.clipboard.writeText( text ).then( done, fallback );
			} else {
				fallback();
			}
		}

		mCopy.addEventListener( 'click', function () {
			var u = cur ? new URL( cur.url, location.href ).href : '';
			var b = curBtn;
			closeMenu();
			if ( b ) {
				b.focus();
			}
			if ( u ) {
				copy( u );
			}
		} );
		mOpen.addEventListener( 'click', function () {
			setTimeout( closeMenu, 0 );
		} );
		menu.addEventListener( 'keydown', function ( e ) {
			var items = [ mOpen, mCopy ];
			if ( e.key === 'Escape' ) {
				e.preventDefault();
				var b = curBtn;
				closeMenu();
				if ( b ) {
					b.focus();
				}
			} else if ( e.key === 'ArrowDown' || e.key === 'ArrowUp' ) {
				e.preventDefault();
				var i = items.indexOf( document.activeElement );
				items[ ( i + ( e.key === 'ArrowDown' ? 1 : -1 ) + 2 ) % 2 ].focus();
			} else if ( e.key === 'Tab' ) {
				var back = curBtn;
				e.preventDefault();
				closeMenu();
				if ( back ) {
					back.focus();
				}
			}
		} );
		document.addEventListener( 'click', function ( e ) {
			if ( ! menu.hidden && ! menu.contains( e.target ) && ( ! curBtn || ! curBtn.contains( e.target ) ) ) {
				closeMenu();
			}
		} );
		document.addEventListener( 'keydown', function ( e ) {
			if ( ! menu.hidden && e.key === 'Escape' && ! menu.contains( document.activeElement ) ) {
				var b = curBtn;
				closeMenu();
				if ( b ) {
					b.focus();
				}
			}
		} );
		// Page scroll (not the tags line) and resize close the menu. A scroll
		// event that arrives after opening but from an earlier scroll is ignored.
		window.addEventListener( 'scroll', function ( e ) {
			if ( menu.hidden || ! ( e.target === document || e.target === document.documentElement || e.target === document.body || e.target === window ) ) {
				return;
			}
			if ( Math.abs( window.pageXOffset - openAt[ 0 ] ) > 1 || Math.abs( window.pageYOffset - openAt[ 1 ] ) > 1 ) {
				closeMenu();
			}
		}, true );
		window.addEventListener( 'resize', function () {
			if ( ! menu.hidden ) {
				closeMenu();
			}
		} );

		function pageButton( label, p, opts ) {
			var b = el( 'button', 'tbtst-pg', label );
			b.type = 'button';
			b.setAttribute( 'data-p', String( p ) );
			if ( opts.disabled ) {
				b.disabled = true;
			}
			if ( opts.current ) {
				b.setAttribute( 'aria-current', 'page' );
			}
			if ( opts.aria ) {
				b.setAttribute( 'aria-label', opts.aria );
			}
			return b;
		}

		function renderPager( total, per ) {
			var n = Math.max( 1, Math.ceil( total / per ) );
			pages.textContent = '';
			pages.appendChild( pageButton( '‹', st.page - 1, { disabled: st.page === 1, aria: 'Previous page' } ) );
			var last = 0;
			for ( var i = 1; i <= n; i++ ) {
				if ( i === 1 || i === n || Math.abs( i - st.page ) <= 1 ) {
					if ( last && i - last > 1 ) {
						pages.appendChild( el( 'span', 'tbtst-gap', '…' ) );
					}
					pages.appendChild( pageButton( String( i ), i, { current: i === st.page } ) );
					last = i;
				}
			}
			pages.appendChild( pageButton( '›', st.page + 1, { disabled: st.page === n, aria: 'Next page' } ) );
		}

		function renderActive() {
			var act = [ [ 'title', 'Title' ], [ 'cat', tests ? 'Area' : 'Category' ], [ 'tags', 'Tags' ], [ 'level', 'Level' ], [ 'q', 'Search' ] ].filter( function ( a ) {
				return f[ a[ 0 ] ].value.trim();
			} );
			active.textContent = '';
			active.hidden = ! act.length;
			if ( ! act.length ) {
				return;
			}
			active.appendChild( document.createTextNode( 'Filters: ' ) );
			act.forEach( function ( a ) {
				var b = el( 'button', 'tbtst-chip', a[ 1 ] + ': ' + f[ a[ 0 ] ].value.trim() + ' ✕' );
				b.type = 'button';
				b.setAttribute( 'data-clr', a[ 0 ] );
				b.setAttribute( 'aria-label', 'Clear the ' + a[ 1 ] + ' filter' );
				active.appendChild( b );
			} );
			if ( act.length > 1 ) {
				var all = el( 'button', 'tbtst-chip', 'Clear all' );
				all.type = 'button';
				all.setAttribute( 'data-clr', 'all' );
				active.appendChild( all );
			}
		}

		function render() {
			var all = list();
			var per = parseInt( f.per.value, 10 ) || 10;
			var n = Math.max( 1, Math.ceil( all.length / per ) );
			st.page = Math.min( Math.max( 1, st.page ), n );
			var s = ( st.page - 1 ) * per;
			var slice = all.slice( s, s + per );
			renderRows( slice );
			range.textContent = all.length ? 'Showing ' + ( s + 1 ) + ' to ' + ( s + slice.length ) + ' of ' + all.length + ' entries' : 'Showing 0 entries';
			renderPager( all.length, per );
			heads.forEach( function ( th ) {
				var k = th.getAttribute( 'data-k' );
				if ( ! k ) {
					return;
				}
				var on = k === st.sort;
				th.setAttribute( 'aria-sort', on ? ( st.dir > 0 ? 'ascending' : 'descending' ) : 'none' );
				th.querySelector( '.tbtst-arr' ).textContent = on ? ( st.dir > 0 ? '↑' : '↓' ) : '↕';
			} );
			renderActive();
		}

		function reset() {
			st.page = 1;
			render();
		}

		[ 'title', 'tags', 'q' ].forEach( function ( k ) {
			f[ k ].addEventListener( 'input', reset );
		} );
		[ 'cat', 'level', 'per' ].forEach( function ( k ) {
			f[ k ].addEventListener( 'change', reset );
		} );
		root.querySelector( 'thead' ).addEventListener( 'click', function ( e ) {
			var th = e.target.closest( 'th[data-k]' );
			if ( ! th ) {
				return;
			}
			var k = th.getAttribute( 'data-k' );
			st.dir = st.sort === k ? -st.dir : 1;
			st.sort = k;
			render();
		} );
		tbody.addEventListener( 'click', function ( e ) {
			var a = e.target.closest( '.tbtst-tgb' );
			if ( a ) {
				var line = a.parentNode.querySelector( '.tbtst-tg-s' );
				var dx = line.clientWidth * 0.7 * ( a.classList.contains( 'tbtst-tgb-r' ) ? 1 : -1 );
				var reduce = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
				line.scrollBy( { left: dx, behavior: reduce ? 'auto' : 'smooth' } );
				return;
			}
			var b = e.target.closest( '.tbtst-tag' );
			if ( b ) {
				f.tags.value = b.getAttribute( 'data-tag' );
				reset();
				return;
			}
			var o = e.target.closest( '.tbtst-open' );
			if ( o ) {
				if ( curBtn === o ) {
					closeMenu();
				} else {
					openMenu( o );
				}
			}
		} );
		pages.addEventListener( 'click', function ( e ) {
			var b = e.target.closest( '.tbtst-pg' );
			if ( b && ! b.disabled ) {
				st.page = parseInt( b.getAttribute( 'data-p' ), 10 ) || 1;
				render();
				var top = root.getBoundingClientRect().top;
				if ( top < 0 ) {
					root.scrollIntoView( { block: 'start' } );
				}
			}
		} );
		active.addEventListener( 'click', function ( e ) {
			var b = e.target.closest( '[data-clr]' );
			if ( ! b ) {
				return;
			}
			var k = b.getAttribute( 'data-clr' );
			( k === 'all' ? [ 'title', 'cat', 'tags', 'level', 'q' ] : [ k ] ).forEach( function ( x ) {
				f[ x ].value = '';
			} );
			reset();
		} );

		render();
	}

	function boot() {
		Array.prototype.forEach.call( document.querySelectorAll( '.tbtst[data-rows]' ), init );
	}
	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
