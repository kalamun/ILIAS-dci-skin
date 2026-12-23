/* Runs synchronously from <head>, before <body> is parsed: flag the states that
   change the layout on <html> so CSS gets the first paint right, instead of
   waiting for DOMContentLoaded (initSideBar / initLayout) to fix it. */
(() => {
  const root = document.documentElement;
  try {
    if (window.localStorage.getItem('sidebar_closed') === 'true') {
      root.classList.add('dci-sidebar-closed');
    }
    const sidebarWidth = Number(window.localStorage.getItem('sidebar_width'));
    if (sidebarWidth > 0) root.style.setProperty('--dci-sidebar-width', `${sidebarWidth}px`);
  } catch (err) { /* storage unavailable: sidebar starts open */ }
  if (window.parent !== window) root.classList.add('dci-in-iframe');
  /* header menus are hidden by CSS until ILIAS' own init shows them; if that
     init never runs, show them anyway once the page has loaded */
  window.addEventListener('load', () => root.classList.add('dci-menus-ready'), { once: true });
})();

window.addEventListener('DOMContentLoaded', () => {
  initMenu();
  initSideBar();
  initDashboard();
  refactorCoursePage();
  initLayout();
  initLoginPage();
  initLegalDocumentsPage();
}, { once: true });

function initLayout() {
  if (window.parent !== window) {
    const pageContent = document.querySelector('.dci-layout-page-content');

    const header = document.querySelector('.page > header');
    if (header) header.parentNode.removeChild(header);

    const footer = pageContent.querySelector('footer');
    if (footer) footer.parentNode.removeChild(footer);

    const sideBar = document.querySelector('.page .dci-sidebar');
    if (sideBar) {
      sideBar.innerHTML = '';
      sideBar.classList.toggle('closed', true);
      pageContent.classList.toggle('sidebar-closed', true);
    }
  }
}

function initLoginPage() {
  if (!document.body.classList.contains('is_login')) return false;

  const container = document.querySelector('.c-field-password');
  const field = container.querySelector('input');

  container.querySelectorAll('.c-field-password__revelation-glyph :is(a, button)').forEach((switcher) => {
    switcher.addEventListener('click', () => {
      field.type = (field.type === 'password' ? 'text' : 'password');
      container.classList.toggle('revealed', field.type === 'text');
    });
  });

  return false;
}

function initLegalDocumentsPage() {
  if (document.body.classList.contains('is_legal_doc')) {
    document.querySelectorAll('form .c-field-radio__item').forEach((elm) => {
      elm.addEventListener('click', (e) => {
        const inputField = elm.querySelector('input');
        if (inputField) {
          inputField.checked = true;
          inputField.form.submit();
        }
      });
    });
  }
}

function initMenu() {
  document.querySelectorAll(
    '.il-mainbar .dci-mainbar-li-submenu a.il-link.link-bulky',
  ).forEach((element) => {
    element.parentNode.removeChild(element);
  });
  document
    .querySelector('.metabar .dci-mainbar-li.search button')
    ?.addEventListener('click', openSearch);
  document
    .querySelector(
      '.metabar .dci-mainbar-li.search #mm_search_form > .input-group input',
    )
    ?.addEventListener('blur', closeSearch);
}

function openSearch() {
  const container = document.querySelector(
    '.metabar .dci-mainbar-li.search #mm_search_form > .input-group',
  );
  container?.classList.add('open');
  container?.querySelector('input')?.focus();
}
function closeSearch() {
  document
    .querySelector(
      '.metabar .dci-mainbar-li.search #mm_search_form > .input-group',
    )
    ?.classList.remove('open');
}

function initDashboard() {
  document.querySelectorAll(
    '.kalamun-training-dashboard_course',
  ).forEach((element) => {
    const { permalink } = element.dataset;
    if (permalink) {
      element.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = permalink;
      });
    }
  });
}

function initSideBar() {
  const sideBar = document.querySelector('.dci-sidebar');
  const pageContent = document.querySelector('.dci-layout-page-content');

  if (sideBar) {
    const toggleMenu = sideBar.querySelector('.dci-sidebar-toggle');
    toggleMenu?.addEventListener('click', toggleSideBar);

    const innerMenu = sideBar.querySelector('.dci-course-tabs-inner');
    /* only the course itself in the menu: closed until the user opens it */
    const isEmpty = !!innerMenu?.classList.contains('is-empty');

    const closed = window.localStorage.getItem('sidebar_closed') === 'true';
    sideBar.classList.toggle('closed', closed || !innerMenu || isEmpty);
    pageContent.classList.toggle('sidebar-closed', closed || !innerMenu || isEmpty);
    /* the element classes take over from the pre-paint flags (see top of file
       and layout.css) */
    pageContent.classList.add('sidebar-ready');
    document.documentElement.classList.remove('dci-sidebar-closed');
    if (innerMenu) initSideBarResize(sideBar, pageContent);
    setTimeout(() => {
      sideBar.classList.toggle('active', !!innerMenu);
      pageContent.classList.toggle('sidebar-active', !!innerMenu);
    }, 200);
  }
}

function refactorCoursePage() {
  const ilContentContainer = document.querySelector('#ilContentContainer');
  if (!ilContentContainer) return false;

  /* .dci-page-wrapper contains #ilContentContainer: it can't be searched inside it */
  const rowWrapper = document.querySelector('body.is_course .dci-page-wrapper');
  if (rowWrapper) {
    const cover = ilContentContainer.querySelector(
      '.xtb-banner',
    );
    if (cover) {
      const coverWrapper = document.querySelector('.dci-course-cover')
        || document.createElement('div');
      coverWrapper.className = 'dci-course-cover';
      coverWrapper.appendChild(cover);
      // rowWrapper.parentNode.insertBefore(coverWrapper, rowWrapper);
    }

    const internalMenu = document.getElementsByClassName('dci-page-navbar')[0];

    if (internalMenu) {
      const internalMenuUl = document.createElement('ul');
      internalMenu.appendChild(internalMenuUl);

      const observer = new IntersectionObserver(
        (entries) => {
          const firstVisible = entries.find((entry) => entry.isIntersecting);
          if (firstVisible) {
            const firstVisibleIndex = Number(
              firstVisible.target?.dataset?.index,
            );
            if (firstVisibleIndex !== false && firstVisibleIndex !== null) {
              internalMenu
                .querySelectorAll('li')
                .forEach((li, index) => li.classList.toggle('visible', index === firstVisibleIndex));
            }
          }
        },
        { threshold: [1] },
      );

      const headings = rowWrapper.querySelectorAll(
        '#il_center_col > h2, #il_center_col > div > h2, .dci-accordion-heading h2, .ilc_va_cntr_AccordCntr h2, .ilc_va_cntr_VAccordCntr h2',
      );
      console.log({headings});
      if (headings.length) {
        headings.forEach((heading, index) => {
          const internalMenuLi = document.createElement('li');
          internalMenuLi.textContent = heading.textContent.trim();
          internalMenuLi.addEventListener('click', () => scrollToElement(heading));
          internalMenuUl.appendChild(internalMenuLi);
          heading.dataset.index = index;
          observer.observe(heading);
        });
      }
    }

    /* open external links in popup */
    rowWrapper.querySelectorAll('a.ilc_link_ExtLink').forEach((link) => {
      link.addEventListener('click', openLinkInPopup);
    });

    /* open scorm in modal */
    rowWrapper.querySelectorAll(
      '.kalamun-card:where([data-type=sahs], [data-type=htlm], [data-type=html], [data-type=file], [data-type=exc], [data-type=tst], [data-type=copa], [data-type=svy], [data-type=lti]) a',
    ).forEach((link) => {
      link.addEventListener('click', openLinkInModal);
    });

    /* open medias linked to images in modal */
    rowWrapper.querySelectorAll(
      '.ilc_Mob a[href*="cmd=displayMedia"], a.ilCOPageSection[target="_blank"]',
    ).forEach((link) => {
      link.addEventListener('click', openLinkInModal);
    });

    /* open interactive image link areas (URL triggers) in a modal;
       popup triggers will open in dedicated modals */
    rowWrapper.querySelectorAll('map.iim area[href]').forEach((area) => {
      const href = area.getAttribute('href');
      if (href && href !== '#') {
        area.addEventListener('click', openLinkInModal);
      } else {
        initInteractiveImagePopupInModal(area);
        area.addEventListener('click', openInteractiveImagePopupInModal);
      }
    });
  }

  document.querySelectorAll('meter').forEach((oldMeter) => {
    const meter = createMeter(Number(oldMeter.getAttribute('value')));
    oldMeter.parentNode.insertBefore(meter, oldMeter);
    oldMeter.parentNode.removeChild(oldMeter, true);
  });

  return true;
}

function scrollToElement(elm) {
  const container = document.querySelector('.dci-layout-page-content');
  if (!container) return false;

  const top = (elm?.getBoundingClientRect().top || 0) + container.scrollTop - 150;
  return container.scrollTo({ top, behavior: 'smooth' });
}

function toggleSideBar() {
  const sideBar = document.querySelector('.dci-sidebar');
  const pageContent = document.querySelector('.dci-layout-page-content');
  sideBar?.classList.toggle('closed');
  pageContent?.classList.toggle('sidebar-closed');
  /* an empty menu always starts closed: opening it is not a preference */
  if (!sideBar?.querySelector('.dci-course-tabs-inner.is-empty')) {
    window.localStorage.setItem(
      'sidebar_closed',
      sideBar.classList.contains('closed'),
    );
  }
}

/* width of the sidebar, in px, kept between 12rem and 60% of the page */
function setSideBarWidth(width, pageContent) {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const min = 12 * rem;
  const max = Math.max(min, pageContent.clientWidth * 0.6);
  const clamped = Math.round(Math.min(max, Math.max(min, width)));
  document.documentElement.style.setProperty('--dci-sidebar-width', `${clamped}px`);
  return clamped;
}

function saveSideBarWidth(width) {
  try {
    window.localStorage.setItem('sidebar_width', width);
  } catch (err) { /* storage unavailable: width kept for this page only */ }
}

/* drag the right border of the sidebar to resize it (arrow keys when focused) */
function initSideBarResize(sideBar, pageContent) {
  const handle = document.createElement('div');
  handle.className = 'dci-sidebar-resizer';
  handle.tabIndex = 0;
  handle.setAttribute('role', 'separator');
  handle.setAttribute('aria-orientation', 'vertical');
  handle.setAttribute('aria-label', 'Resize sidebar');
  sideBar.appendChild(handle);

  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    const startX = e.clientX;
    const startWidth = sideBar.getBoundingClientRect().width;
    let width = startWidth;
    sideBar.classList.add('resizing');
    pageContent.classList.add('sidebar-resizing');

    const onMove = (ev) => {
      width = setSideBarWidth(startWidth + ev.clientX - startX, pageContent);
    };
    const onEnd = () => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('pointerup', onEnd);
      handle.removeEventListener('pointercancel', onEnd);
      sideBar.classList.remove('resizing');
      pageContent.classList.remove('sidebar-resizing');
      saveSideBarWidth(width);
    };
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onEnd);
    handle.addEventListener('pointercancel', onEnd);
  });

  handle.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -16, ArrowRight: 16 }[e.key];
    if (!step) return;
    e.preventDefault();
    const width = sideBar.getBoundingClientRect().width + step;
    saveSideBarWidth(setSideBarWidth(width, pageContent));
  });
}

function createMeter(progress) {
  const normalizedProgress = Math.round(Math.min(progress, 100));
  const wrapper = document.createElement('div');

  let progressColor = 'green';
  if (normalizedProgress < 50) {
    progressColor = 'red';
  } else if (normalizedProgress < 100) {
    progressColor = 'yellow';
  }
  wrapper.className = `dci-meter progress-${progressColor}`;
  wrapper.dataset.progress = normalizedProgress;
  wrapper.dataset.progressRange = `${Math.ceil(normalizedProgress / 10)}0`;
  wrapper.innerHTML = `<span class="dci-meter-value" style="left:${normalizedProgress}%">${normalizedProgress}%</span><div class="dci-meter-progress" style="width:${normalizedProgress}%"></div>`;

  return wrapper;
}

function closeModal() {
  document.querySelectorAll('.dci-modal').forEach((modal) => {
    modal.parentNode.removeChild(modal);
  });
}

function reloadCard(card) {
  if (!card) return false;
  fetch(window.location.href)
    .then((response) => response.text())
    .then((html) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const query = `.kalamun-card[data-id="${card.dataset.id}"]`;
      const originalCards = Array.from(document.body.querySelectorAll(query));
      Array.from(doc.querySelectorAll(query)).forEach((newCard, index) => {
        const originalCard = originalCards[index];
        if (originalCard) {
          originalCard.parentNode.insertBefore(newCard, originalCard);
          originalCard.parentNode.removeChild(originalCard);

          newCard.querySelectorAll('meter').forEach((oldMeter) => {
            const meter = createMeter(Number(oldMeter.getAttribute('value')));
            oldMeter.parentNode.insertBefore(meter, oldMeter);
            oldMeter.parentNode.removeChild(oldMeter, true);
          });

          /* open scorm in modal */
          if (
            ['sahs', 'htlm', 'html', 'file', 'exc', 'tst', 'copa', 'svy', 'lti'].includes(
              newCard.dataset.type,
            )
          ) {
            newCard.querySelectorAll('a').forEach((link) => {
              link.addEventListener('click', openLinkInModal);
            });
          }
        }
      });

      const newHeadings = doc.querySelectorAll('.dci-accordion-heading');
      const oldHeadings = document.querySelectorAll('.dci-accordion-heading');
      oldHeadings?.forEach((heading, i) => {
        if (newHeadings[i]) {
          heading.parentNode.insertBefore(newHeadings[i], heading);
          heading.parentNode.removeChild(heading);
        }
      });

      const queryCourseProgress = '.dci-course-tabs-inner span.course-progress';
      const newMenuCourseProgress = doc.querySelectorAll(queryCourseProgress);
      const oldMenuCourseProgress = document.querySelectorAll(queryCourseProgress);
      oldMenuCourseProgress?.forEach((progress, i) => {
        if (newMenuCourseProgress[i]) {
          progress.parentNode.insertBefore(newMenuCourseProgress[i], progress);
          progress.parentNode.removeChild(progress);
          newMenuCourseProgress[i].querySelectorAll('meter').forEach((oldMeter) => {
            const meter = createMeter(Number(oldMeter.getAttribute('value')));
            oldMeter.parentNode.insertBefore(meter, oldMeter);
            oldMeter.parentNode.removeChild(oldMeter, true);
          });
        }
      });

      const queryMenuProgress = '.dci-course-tabs-inner span.progress';
      const newMenuProgress = doc.querySelectorAll(queryMenuProgress);
      const oldMenuProgress = document.querySelectorAll(queryMenuProgress);
      oldMenuProgress?.forEach((progress, i) => {
        if (newMenuProgress[i]) {
          progress.parentNode.insertBefore(newMenuProgress[i], progress);
          progress.parentNode.removeChild(progress);
        }
      });
    })
    .catch((err) => {
      console.log('Failed to fetch page: ', err);
    });

  return true;
}

/* Resolve a link to an absolute http(s) URL; anything else (javascript:, data:,
   unparsable...) returns null so the caller leaves the link to the browser. */
function getSafeHttpUrl(link) {
  if (!link || !link.href) return null;
  let url;
  try {
    url = new URL(link.href, window.location.href);
  } catch (err) {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  return url;
}

function openLinkInPopup(e) {
  const link = e.currentTarget || e.target;
  const url = getSafeHttpUrl(link);
  /* not an http(s) link: keep the browser's default behaviour */
  if (!url) return;

  e.preventDefault();
  e.stopImmediatePropagation();

  const popupWidth = Math.min(1200, window.screen.width);
  const popupHeight = Math.min(700, window.screen.height);
  const popupLeft = (window.screen.width - popupWidth) / 2;
  const popupTop = (window.screen.height - popupHeight) / 2;
  window.open(url.href, 'iliasLinkPopUpWindow', `height=${popupHeight}, width=${popupWidth}, left=${popupLeft}, top=${popupTop}, resizable=yes, scrollbars=yes, toolbar=yes, noopener, noreferrer`);
}

function openLinkInModal(e) {
  const link = e.currentTarget || e.target;
  const url = getSafeHttpUrl(link);
  /* only http(s) links are opened in the modal; anything else (javascript:,
     data:...) keeps the browser's default behaviour */
  if (!url) return;

  e.preventDefault();
  e.stopImmediatePropagation();

  closeModal();

  let parentCard = false;
  for (let parent = link; parent; parent = parent.parentNode) {
    if (parent?.classList?.contains('kalamun-card')) {
      parentCard = parent;
      break;
    }
  }

  const modalWrapper = document.createElement('DIV');

  const modalBkg = document.createElement('DIV');
  modalBkg.className = 'dci-modal_bkg';
  modalBkg.addEventListener('click', closeModal);

  const modalHeader = document.createElement('DIV');
  modalHeader.className = 'dci-modal_header';

  const modalTitle = document.createElement('DIV');
  modalTitle.className = 'dci-modal_title';
  modalTitle.appendChild(document.createTextNode(link.title));

  const modalClose = document.createElement('DIV');
  modalClose.className = 'dci-modal_close';
  modalClose.addEventListener('click', closeModal);
  if (parentCard) {
    modalClose.addEventListener('click', () => reloadCard(parentCard));
  }
  const modalCloseSpan = document.createElement('SPAN');
  modalCloseSpan.className = 'icon-close';

  const modalBody = document.createElement('DIV');
  modalBody.className = 'dci-modal_body';

  const isVideo = !!url.href.match(/\.mp4$/) || url.href.includes('cmd=displayMedia');

  const modalBodyContent = document.createElement('IFRAME');
  /* same identification as ILIAS' own embedded LTI iframe (tpl.lti_content.html):
     some LTI tools rely on the frame's name */
  modalBodyContent.id = 'ltiIframe';
  modalBodyContent.name = 'ltiIframe';
  /* let the framed content reach tools hosted on the local network (Chrome's Local Network Access) */
  modalBodyContent.setAttribute('allow', 'local-network-access');
  if (url.origin !== window.location.origin) {
    /* third-party page: no navigation of the ILIAS window, no referrer.
       ILIAS content (same origin) is not sandboxed: it needs scripts and its
       own origin, and a sandbox granting both would be ineffective anyway. */
    modalBodyContent.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-presentation');
    modalBodyContent.referrerPolicy = 'no-referrer';
  }
  modalBodyContent.src = url.href;

  modalWrapper.className = `dci-modal${isVideo ? ' is-video' : ''}`;

  modalHeader.appendChild(modalTitle);
  modalClose.appendChild(modalCloseSpan);
  modalHeader.appendChild(modalClose);
  modalBody.appendChild(modalBodyContent);
  modalWrapper.appendChild(modalBkg);
  modalWrapper.appendChild(modalHeader);
  modalWrapper.appendChild(modalBody);

  document.body.appendChild(modalWrapper);
}

function initInteractiveImagePopupInModal(area) {
  /* remove the SVG overlay ILIAS injects over interactive images: it intercepts
     clicks on the image areas, so our own modal handler needs it gone */
  if (!area) return;
  const mapName = area.parentNode.getAttribute('name');
  const img = document.querySelector(`.ilc_Mob img[usemap="#${mapName}"]`);
  if (!img) return;
  const container = img.parentNode;

  const removeSVG = () => {
    const svg = container.querySelector('svg');
    if (!svg) return false;
    svg.parentNode.removeChild(svg);
    return true;
  };

  if (removeSVG()) return;

  const observer = new MutationObserver(() => {
    removeSVG();
  });
  observer.observe(container, { childList: true, subtree: true });

  setTimeout(() => observer.disconnect(), 4000);
}

function openInteractiveImagePopupInModal(e) {
  e.preventDefault();
  e.stopImmediatePropagation();

  closeModal();

  const clickedArea = e.target;
  const span = clickedArea.parentNode.querySelector(`span[data-copg-iim-area-id=${clickedArea.id}]`);
  const popup = document.querySelector(`#iim_popup_${span.getAttribute('data-copg-iim-area-id').replace('marea_', '')}_${span.getAttribute('data-copg-iim-tr-nr')}`);

  const modalWrapper = document.createElement('DIV');

  const modalBkg = document.createElement('DIV');
  modalBkg.className = 'dci-modal_bkg';
  modalBkg.addEventListener('click', closeModal);

  const modalHeader = document.createElement('DIV');
  modalHeader.className = 'dci-modal_header';

  const modalTitle = document.createElement('DIV');
  modalTitle.className = 'dci-modal_title';
  modalTitle.appendChild(document.createTextNode(clickedArea.getAttribute('title')));

  const modalClose = document.createElement('DIV');
  modalClose.className = 'dci-modal_close';
  modalClose.addEventListener('click', closeModal);

  const modalCloseSpan = document.createElement('SPAN');
  modalCloseSpan.className = 'icon-close';

  const modalBody = document.createElement('DIV');
  modalBody.className = 'dci-modal_body';

  const modalBodyContent = document.createElement('DIV');
  modalBodyContent.appendChild(popup.cloneNode(true));

  modalWrapper.className = 'dci-modal is-popup';

  modalHeader.appendChild(modalTitle);
  modalClose.appendChild(modalCloseSpan);
  modalHeader.appendChild(modalClose);
  modalBody.appendChild(modalBodyContent);
  modalWrapper.appendChild(modalBkg);
  modalWrapper.appendChild(modalHeader);
  modalWrapper.appendChild(modalBody);

  document.body.appendChild(modalWrapper);
}
