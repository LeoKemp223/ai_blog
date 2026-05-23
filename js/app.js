var currentSearch = '';
var currentTag = '';

function handleSearch(query) {
  currentSearch = query;
  if (window.location.hash === '#/' || window.location.hash === '' || window.location.hash === '#') {
    renderHome({ search: currentSearch, tag: currentTag });
  } else {
    window.location.hash = '#/';
  }
}

function toggleMobileMenu() {
  var menu = document.getElementById('navMenu');
  if (menu) menu.classList.toggle('open');
}

// Back to top
window.addEventListener('scroll', function () {
  var btn = document.getElementById('backToTop');
  if (btn) {
    if (window.scrollY > 300) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }
});

(function () {
  marked.use({
    breaks: true,
    gfm: true
  });

  Router.addRoute(/^#\/$/, function () {
    currentTag = '';
    renderHome({ search: currentSearch, tag: currentTag });
  });
  Router.addRoute(/^#\/\?tag=(.+)$/, function (tag) {
    currentTag = decodeURIComponent(tag);
    renderHome({ search: currentSearch, tag: currentTag });
  });
  Router.addRoute(/^#\/home$/, function () {
    currentTag = '';
    renderHome({ search: currentSearch, tag: currentTag });
  });
  Router.addRoute(/^#\/article\/(.+)$/, renderArticle);
  Router.addRoute(/^#\/about$/, renderAbout);

  // Parse initial URL for search params
  var hash = window.location.hash || '#/';
  var tagMatch = hash.match(/^#\/\?tag=(.+)$/);
  if (tagMatch) {
    currentTag = decodeURIComponent(tagMatch[1]);
  }

  Router.start();
})();
