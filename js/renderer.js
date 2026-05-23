var app = document.getElementById('app');

function escapeHtml(str) {
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

function formatDate(dateStr) {
  var parts = dateStr.split('-');
  return parts[0] + '-' + parts[1] + '-' + parts[2];
}

function estimateReadingTime(text) {
  var chineseChars = (text.match(/[一-鿿]/g) || []).length;
  var minutes = Math.max(1, Math.ceil(chineseChars / 400));
  return minutes + ' min';
}

function renderLoading() {
  return '<div class="loading"><div class="spinner"></div></div>';
}

function getCategories() {
  var cats = {};
  SITE_CONFIG.posts.forEach(function (p) {
    if (p.published && p.category) cats[p.category] = (cats[p.category] || 0) + 1;
  });
  return cats;
}

function renderSidebar(searchQuery, selectedTag) {
  var html = '<div class="sidebar">';

  // Author card
  html += '<div class="sidebar-card author-card">';
  html += '  <div class="author-avatar">智</div>';
  html += '  <h3 class="author-name">' + escapeHtml(SITE_CONFIG.author) + '</h3>';
  html += '  <span class="author-title">500强资深嵌入式开发工程师</span>';
  html += '  <p class="author-bio">' + escapeHtml(SITE_CONFIG.bio) + '</p>';
  html += '  <div class="author-stats">';
  html += '    <div class="author-stat"><span class="author-stat-label">文章</span><span class="author-stat-value">' + SITE_CONFIG.posts.length + '</span></div>';
  var cats = getCategories();
  html += '    <div class="author-stat"><span class="author-stat-label">分类</span><span class="author-stat-value">' + Object.keys(cats).length + '</span></div>';
  html += '    <div class="author-stat"><span class="author-stat-label">标签</span><span class="author-stat-value">' + SITE_CONFIG.globalTags.length + '</span></div>';
  html += '  </div>';
  if (SITE_CONFIG.socials && SITE_CONFIG.socials.length) {
    html += '<div class="author-socials">';
    SITE_CONFIG.socials.forEach(function (s) {
      html += '<a href="' + s.url + '" target="_blank" class="social-btn">' + escapeHtml(s.name) + '</a>';
    });
    html += '</div>';
  }
  html += '</div>';

  // Tag cloud
  html += '<div class="sidebar-card">';
  html += '  <h4 class="sidebar-card-title"><span class="sidebar-card-title-bar indigo"></span>标签</h4>';
  html += '  <div class="tag-cloud">';
  SITE_CONFIG.globalTags.forEach(function (tag) {
    var cls = selectedTag === tag ? ' style="background:#eff6ff;color:#2563eb;border-color:#bfdbfe;"' : '';
    html += '<a href="#/?tag=' + encodeURIComponent(tag) + '" class="tag"' + cls + '>#' + escapeHtml(tag) + '</a>';
  });
  html += '  </div>';
  html += '</div>';

  html += '</div>';
  return html;
}

function renderHome(params) {
  var searchQuery = (params && params.search) || '';
  var selectedTag = (params && params.tag) || '';

  var posts = SITE_CONFIG.posts
    .filter(function (p) { return p.published; })
    .sort(function (a, b) { return b.date.localeCompare(a.date); });

  // Filter
  if (searchQuery) {
    var q = searchQuery.toLowerCase();
    posts = posts.filter(function (p) {
      return p.title.toLowerCase().indexOf(q) >= 0 ||
             p.excerpt.toLowerCase().indexOf(q) >= 0 ||
             (p.tags && p.tags.some(function (t) { return t.toLowerCase().indexOf(q) >= 0; }));
    });
  }
  if (selectedTag) {
    posts = posts.filter(function (p) {
      return p.tags && p.tags.indexOf(selectedTag) >= 0;
    });
  }

  var html = '<div class="container">';
  html += '<div class="home-layout">';

  // Left: article list
  html += '<div>';

  // Filter bar
  if (searchQuery || selectedTag) {
    html += '<div class="filter-bar">';
    html += '  <div>';
    html += '    <span class="filter-bar-label">当前过滤:</span>';
    if (selectedTag) html += '<span class="filter-bar-badge">#' + escapeHtml(selectedTag) + '</span>';
    if (searchQuery) html += '<span class="filter-bar-badge">"' + escapeHtml(searchQuery) + '"</span>';
    html += '  </div>';
    html += '  <a href="#/" class="filter-bar-clear">重置</a>';
    html += '</div>';
  }

  // Section heading
  html += '<div class="section-heading">';
  html += '  <div class="section-heading-left"><span class="section-heading-bar"></span>';
  html += selectedTag ? '# ' + escapeHtml(selectedTag) + ' 的文章' : '最新干货分享';
  html += ' <span style="color:var(--color-text-muted);font-weight:400;font-size:14px;">(' + posts.length + ')</span></div>';
  html += '</div>';

  // Cards
  html += '<div class="card-list">';
  for (var i = 0; i < posts.length; i++) {
    var post = posts[i];
    html += '<div class="card" onclick="window.location.hash=\'#/article/' + escapeHtml(post.slug) + '\'">';
    html += '  <div class="card-meta">';
    if (post.category) {
      html += '<span class="card-category">' + escapeHtml(post.category) + '</span>';
    }
    html += '    <span>' + formatDate(post.date) + '</span>';
    if (post.tags && post.tags.length > 2) {
      html += '    <span>~ ' + estimateReadingTime(post.excerpt) + '</span>';
    }
    html += '  </div>';
    html += '  <h3 class="card-title"><a href="#/article/' + escapeHtml(post.slug) + '">' + escapeHtml(post.title) + '</a></h3>';
    html += '  <p class="card-excerpt">' + escapeHtml(post.excerpt) + '</p>';
    html += '  <div class="card-bottom">';
    html += '    <div class="card-tags">';
    if (post.tags) {
      for (var j = 0; j < Math.min(post.tags.length, 4); j++) {
        html += '<span class="tag">#' + escapeHtml(post.tags[j]) + '</span>';
      }
    }
    html += '    </div>';
    html += '    <a href="#/article/' + escapeHtml(post.slug) + '" class="card-read-more">查看详情 &rarr;</a>';
    html += '  </div>';
    html += '</div>';
  }
  if (posts.length === 0) {
    html += '<div style="text-align:center;padding:48px 0;color:var(--color-text-muted);">';
    html += '  <p style="font-size:14px;">暂无匹配的文章</p>';
    html += '  <a href="#/" style="font-size:12px;margin-top:8px;display:inline-block;">清除检索条件</a>';
    html += '</div>';
  }
  html += '</div>';

  html += '</div>';

  // Right: sidebar
  html += renderSidebar(searchQuery, selectedTag);

  html += '</div></div>';

  app.innerHTML = html;
  document.title = SITE_CONFIG.title;
  window.scrollTo(0, 0);
}

function renderArticle(slug) {
  var post = SITE_CONFIG.posts.filter(function (p) { return p.slug === slug; })[0];
  if (!post) {
    render404();
    return;
  }

  app.innerHTML = renderLoading();

  fetch(SITE_CONFIG.baseUrl + 'posts/' + slug + '.md')
    .then(function (res) {
      if (!res.ok) throw new Error('Not found');
      return res.text();
    })
    .then(function (md) {
      var html = '<div class="container container--narrow">';
      html += '<article class="article-detail">';

      // Breadcrumb
      html += '<div class="article-breadcrumb">';
      html += '  <a href="#/" class="back-link">&larr; 返回首页</a>';
      html += '  <div class="breadcrumb-path">';
      html += '    <span>首页</span><span class="breadcrumb-sep">/</span>';
      if (post.category) html += '<span>' + escapeHtml(post.category) + '</span><span class="breadcrumb-sep">/</span>';
      html += '    <span class="breadcrumb-current">' + escapeHtml(post.title) + '</span>';
      html += '  </div>';
      html += '</div>';

      // Title
      html += '<h1 class="article-title">' + escapeHtml(post.title) + '</h1>';

      // Meta
      html += '<div class="article-meta">';
      html += '  <span class="article-meta-item">' + escapeHtml(SITE_CONFIG.author) + '</span>';
      html += '  <span class="meta-separator">|</span>';
      html += '  <span class="article-meta-item">' + formatDate(post.date) + '</span>';
      html += '  <span class="meta-separator">|</span>';
      html += '  <span class="article-meta-item">' + estimateReadingTime(md) + '</span>';
      html += '</div>';

      // Content
      html += '<div class="article-content">' + marked.parse(md) + '</div>';

      // Tags footer
      if (post.tags && post.tags.length) {
        html += '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:20px;border-top:1px solid var(--color-border-light);margin-top:24px;">';
        html += '  <span style="font-size:12px;color:var(--color-text-muted);">标签：</span>';
        for (var i = 0; i < post.tags.length; i++) {
          html += '<span class="tag">#' + escapeHtml(post.tags[i]) + '</span>';
        }
        html += '</div>';
      }

      html += '</article>';
      html += '</div>';

      app.innerHTML = html;
      document.title = post.title + ' - ' + SITE_CONFIG.title;
      window.scrollTo(0, 0);
      hljs.highlightAll();
    })
    .catch(function () {
      render404();
    });
}

function renderAbout() {
  app.innerHTML = renderLoading();

  fetch(SITE_CONFIG.baseUrl + 'about.md')
    .then(function (res) {
      if (!res.ok) throw new Error('Not found');
      return res.text();
    })
    .then(function (md) {
      var html = '<div class="container container--narrow">';
      html += '<article class="article-detail">';
      html += '  <div class="article-breadcrumb">';
      html += '    <a href="#/" class="back-link">&larr; 返回首页</a>';
      html += '    <div class="breadcrumb-path"><span class="breadcrumb-current">关于我</span></div>';
      html += '  </div>';
      html += '  <div class="article-content">' + marked.parse(md) + '</div>';
      html += '</article>';
      html += '</div>';

      app.innerHTML = html;
      document.title = '关于 - ' + SITE_CONFIG.title;
      window.scrollTo(0, 0);
      hljs.highlightAll();
    })
    .catch(function () {
      render404();
    });
}

function render404() {
  var html = '<div class="container container--narrow text-center">';
  html += '<div class="not-found">';
  html += '  <h1 class="not-found-title">404</h1>';
  html += '  <p class="not-found-text">页面未找到</p>';
  html += '  <a href="#/" class="back-link">&larr; 返回首页</a>';
  html += '</div>';
  html += '</div>';

  app.innerHTML = html;
  document.title = '404 - ' + SITE_CONFIG.title;
}
