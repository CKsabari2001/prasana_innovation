document.addEventListener("DOMContentLoaded", function () {
  // Toggle submenu accordion behavior in mobile menu
  var mobileParents = document.querySelectorAll(".mobile-menu li.menu-item-has-children > a");
  mobileParents.forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      // allow normal navigation if href is an external link or has a real target
      var href = anchor.getAttribute("href");
      if (!href || href === "#" || href.toLowerCase().indexOf("javascript:") === 0) {
        e.preventDefault();
      } else {
        // If the link has a real href and user intends to navigate, don't block
        // But we still allow toggle on small screens if needed - keep default behavior
      }

      var li = anchor.parentElement;
      if (li.classList.contains("open")) {
        li.classList.remove("open");
      } else {
        // close any other open sibling accordions for clean UX
        var siblings = li.parentElement.querySelectorAll(":scope > li.open");
        siblings.forEach(function (s) {
          if (s !== li) s.classList.remove("open");
        });
        li.classList.add("open");
      }
    });
  });

  // Accessibility: close mobile menu when clicking outside (optional)
  var menuToggle = document.getElementById("menu-toggle");
  document.addEventListener("click", function (e) {
    var mobileMenu = document.querySelector(".mobile-menu");
    var mobileContainer = document.querySelector(".mobile-container");
    if (!mobileMenu || !menuToggle) return;
    // if menu is open (#menu-toggle checked) and click is outside the mobile menu and hamburger
    if (menuToggle.checked) {
      var clickInsideMenu =
        mobileMenu.contains(e.target) || (mobileContainer && mobileContainer.contains(e.target));
      if (!clickInsideMenu) {
        menuToggle.checked = false; // close menu
      }
    }
  });

  // Sticky header behavior: toggle `.is-sticky` on the header when user scrolls
  (function () {
    var header = document.querySelector(".header-menu-area");
    if (!header) return;

    // store the header height for reference (we'll use it when opening mobile menu)
    var originalHeaderHeight = header.getBoundingClientRect().height;

    var lastKnownScrollY = 0;
    var ticking = false;

    function onScroll() {
      lastKnownScrollY = window.scrollY || window.pageYOffset;
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateSticky(lastKnownScrollY);
          ticking = false;
        });
        ticking = true;
      }
    }

    function updateSticky(scrollY) {
      var threshold = 60; // start sticky after 60px for a natural feel
      if (scrollY > threshold) {
        if (!header.classList.contains("is-sticky")) {
          header.classList.add("is-sticky");
          // On larger screens, make room for the fixed header to avoid content jump
          if (window.innerWidth >= 992) {
            document.body.style.paddingTop = header.getBoundingClientRect().height + 'px';
          }
          // Update mobile menu sizing when header becomes sticky
          setMobileMenuPadding();
        }
      } else {
        if (header.classList.contains("is-sticky")) {
          header.classList.remove("is-sticky");
          // remove reserved space when header is not sticky
          document.body.style.paddingTop = '';
          // Update mobile menu sizing when header stops being sticky
          setMobileMenuPadding();
        }
      }
    }

    // Recalculate header height on resize (in case layout changes)
    window.addEventListener("resize", function () {
      originalHeaderHeight = header.getBoundingClientRect().height;
      // keep mobile menu padding accurate if it's open
      setMobileMenuPadding();
      // If header is sticky, update body padding on larger screens
      if (header.classList.contains('is-sticky')) {
        if (window.innerWidth >= 992) {
          document.body.style.paddingTop = header.getBoundingClientRect().height + 'px';
        } else {
          document.body.style.paddingTop = '';
        }
      }
    });

    // Initial check in case page is loaded scrolled down
    updateSticky(window.scrollY || window.pageYOffset);
    // Ensure mobile menu padding is correct when opening
    var mobileMenu = document.querySelector('.mobile-menu');
    function setMobileMenuPadding() {
      try {
        if (!mobileMenu || !menuToggle || !header) return;
        if (menuToggle.checked) {
          var h = header.getBoundingClientRect().height;
          // set inline padding-top (so content is visible below header)
          mobileMenu.style.paddingTop = h + 'px';
          // set height so the panel fits the remaining viewport (like your example)
          mobileMenu.style.height = 'calc(100vh - ' + h + 'px)';
        } else {
          mobileMenu.style.paddingTop = '';
          mobileMenu.style.height = '';
        }
      } catch (e) {
        // ignore errors in weird older browsers
      }
    }
    // update padding when menu toggle changes or on resize
    if (menuToggle) menuToggle.addEventListener('change', setMobileMenuPadding);
    window.addEventListener('resize', setMobileMenuPadding);
    // call once to pick up current state
    setMobileMenuPadding();
    window.addEventListener("scroll", onScroll, { passive: true });
  })();
});
