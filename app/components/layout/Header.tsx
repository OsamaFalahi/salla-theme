import { useQuery } from '@tanstack/react-query';
import { SallaSearch } from '@salla.sa/twilight-components-react/search';
import { SallaUserMenu } from '@salla.sa/twilight-components-react/user-menu';
import { SallaCartSummary } from '@salla.sa/twilight-components-react/cart-summary';
import { useRouterState } from '@tanstack/react-router';
import { useState } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { menu } from '@salla.sa/twilight-theme-engine/api/menu';
import { MapPinIcon, SearchIcon, ShoppingBagIcon } from '../icons';
import { useNavHasContent } from '../../hooks/useNavHasContent';
import { HOME_ROUTE_ID } from '../../lib/routeIds';
import { builtInMenuKind } from '../../lib/menuItemKind';
import { pruneUntitled } from '../../lib/menuOverflow';
import { HeaderNav } from './HeaderNav';
import { PageAdvertisements } from './PageAdvertisements';
import { AseelTopbar, whatsappHref } from './AseelChrome';

/** Opens the Salla search modal (the `<SallaSearch />` at the end of the header). */
const openSearch = () => window.salla?.event?.dispatch('search::open');
const openScopes = () => window.salla?.event?.dispatch('scopes::open');

/**
 * Aseel header -- one design on phones and desktops (as in the original mockup):
 *
 *   1. top bar            merchant messages (or the store's phone / email)
 *   2. main row           logo · search pill · WhatsApp · account · cart
 *                         (on phones the search pill drops to its own full row)
 *   3. category strip     "All categories" (opens the drawer) + the store's own menu
 *
 * Everything comes from the store: logo, name, WhatsApp, menu, cart, account.
 * The row stays pinned while scrolling. The drawer (`HeaderNav`) can be opened from
 * outside too: pass `navOpen` + `onNavOpenChange` (ThemeLayout does, for the bottom bar).
 */
interface HeaderProps {
  navOpen?: boolean;
  onNavOpenChange?: (open: boolean) => void;
}

export function Header({ navOpen: navOpenProp, onNavOpenChange }: HeaderProps = {}) {
  const { store } = useTwilight();
  const { t } = useTranslation();
  const navHasContent = useNavHasContent();
  const [navOpenState, setNavOpenState] = useState(false);
  const navOpen = navOpenProp ?? navOpenState;
  const setNavOpen = (open: boolean) => {
    if (navOpenProp === undefined) setNavOpenState(open);
    onNavOpenChange?.(open);
  };
  // Route match (same on the server and the client) so the home page keeps its single `<h1>`.
  const isHomePage = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId === HOME_ROUTE_ID),
  });
  const BrandName = isHomePage ? 'h1' : 'span';

  const { data: rawItems } = useQuery(menu.queries.header());
  const items = pruneUntitled(rawItems ?? []);
  const showCats = navHasContent || items.length > 0;

  const wa = whatsappHref(store?.contacts?.whatsapp || store?.social?.whatsapp);
  const searchLabel = t('blocks.header.search', 'Search');

  return (
    <div className="site-header aseel-site-header">
      {/* The status bar's height inside the Salla app; nothing in a browser. */}
      <div className="site-header__safe-area" aria-hidden="true" />
      <HookSlot name="header:start" />
      <PageAdvertisements />
      <AseelTopbar />

      <header className="aseel-header">
        <div className="container aseel-header__row">
          <a className="aseel-logo" href={store?.url || '/'}>
            <Image src={store?.logo} alt="" priority width={160} height={54} />
            <BrandName className="sr-only">{store?.name || 'Store'}</BrandName>
          </a>

          <div className="aseel-search" role="search">
            <button type="button" className="aseel-search__field" onClick={openSearch}>
              <SearchIcon aria-hidden="true" />
              <span className="aseel-search__placeholder">
                {t('blocks.aseel.search_placeholder', 'Search the store…')}
              </span>
            </button>
            <button type="button" className="aseel-search__btn" onClick={openSearch}>
              {searchLabel}
            </button>
          </div>

          <div className="aseel-actions">
            {wa && (
              <a
                className="aseel-ic aseel-ic--wa"
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('blocks.aseel.whatsapp', 'Chat on WhatsApp')}
              >
                <i className="sicon-whatsapp" aria-hidden="true" />
              </a>
            )}
            {store?.scope && (
              <button
                type="button"
                className="aseel-ic"
                data-testid="store-header-scope-btn"
                aria-label={store.scope.name || t('blocks.header.branches', 'Branches')}
                title={store.scope.name || undefined}
                onClick={openScopes}
              >
                <MapPinIcon aria-hidden="true" />
              </button>
            )}
            <SallaUserMenu avatarOnly showHeader relativeDropdown className="aseel-ic aseel-ic--user" />
            <SallaCartSummary className="aseel-cart">
              <ShoppingBagIcon slot="icon" aria-hidden="true" />
            </SallaCartSummary>
          </div>
        </div>

        {showCats && (
          <nav className="aseel-cats" aria-label={t('blocks.header.main_menu', 'Menu')}>
            <div className="container aseel-cats__inner">
              {navHasContent && (
                <button
                  type="button"
                  className="aseel-cats__all"
                  aria-expanded={navOpen}
                  aria-haspopup="dialog"
                  onClick={() => setNavOpen(true)}
                >
                  {t('blocks.aseel.all_categories', 'All categories')}
                </button>
              )}
              {items.map((item) => (
                <Link
                  key={`${String(item.id)}-${item.url}`}
                  to={item.url}
                  className={`aseel-cats__link${
                    builtInMenuKind(item) === 'offers' ? ' aseel-cats__link--offers' : ''
                  }`}
                >
                  {item.title}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      <div className="aseel-header__bullet container">
        <salla-bullet-delivery-tag data-testid="store-header-bullet-delivery" />
      </div>

      <HeaderNav open={navOpen} onClose={() => setNavOpen(false)} />

      <SallaSearch suppressHydrationWarning />

      <HookSlot name="header:end" />
    </div>
  );
}
