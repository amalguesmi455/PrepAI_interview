<template>
  <div id="layout">
    <nav class="navbar">
      <router-link to="/" class="logo">
        <span class="logo-icon">⬡</span>
        <span class="logo-text">Prep<em>AI</em></span>
      </router-link>
      <div class="nav-right">
        <span class="nav-badge">Powered by Groq</span>
      </div>
    </nav>
    <main>
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<style>
.navbar {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 60px;
  background: rgba(7, 11, 20, 0.85);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--text);
  font-family: var(--font-head);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.logo-icon {
  color: var(--accent);
  font-size: 22px;
}

.logo em {
  font-style: normal;
  color: var(--accent);
}

.nav-badge {
  font-size: 11px;
  font-weight: 600;
  color: var(--text3);
  border: 1px solid var(--border);
  padding: 4px 10px;
  border-radius: 20px;
  letter-spacing: 0.05em;
}

main {
  padding-top: 60px;
  min-height: 100vh;
}

.page-enter-active, .page-leave-active { transition: opacity 0.2s, transform 0.2s; }
.page-enter-from { opacity: 0; transform: translateY(8px); }
.page-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
