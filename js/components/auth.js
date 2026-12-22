export function renderAuthPage(mode = 'login', errorMsg = '') {
  const isLogin = mode === 'login';
  return `
    <div class="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div class="bg-white w-full max-w-md rounded-2xl shadow-studio border border-[#EAE4DF] p-6 sm:p-8 space-y-6">
        <div class="text-center space-y-1">
          <div class="w-12 h-12 rounded-2xl bg-[#F26A38] text-white font-extrabold text-xl flex items-center justify-center mx-auto shadow-md">DP</div>
          <h1 class="font-heading text-2xl font-extrabold text-[#292929] pt-2">DesignProof AI</h1>
          <p class="text-xs text-gray-500">
            ${isLogin ? 'Masuk ke akun Anda untuk mengelola proyek desain.' : 'Daftar akun baru dan pilih peran Anda.'}
          </p>
        </div>

        ${errorMsg ? `<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">${errorMsg}</div>` : ''}

        <form onsubmit="window.appActions.${isLogin ? 'handleLogin' : 'handleRegister'}(event)" class="space-y-4">
          ${!isLogin ? `
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Nama Lengkap</label>
              <input id="auth-name" type="text" required placeholder="Contoh: Rina Kusuma"
                class="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE4DF] text-sm focus:outline-none focus:ring-2 focus:ring-[#F26A38]" />
            </div>
          ` : ''}

          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">Email</label>
            <input id="auth-email" type="email" required placeholder="nama@email.com"
              class="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE4DF] text-sm focus:outline-none focus:ring-2 focus:ring-[#F26A38]" />
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">Password</label>
            <input id="auth-password" type="password" required minlength="4" placeholder="Minimal 4 karakter"
              class="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE4DF] text-sm focus:outline-none focus:ring-2 focus:ring-[#F26A38]" />
          </div>

          ${!isLogin ? `
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Pilih Role / Peran</label>
              <select id="auth-role"
                class="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE4DF] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#F26A38]">
                <option value="requester">Requester (Pemohon Desain)</option>
                <option value="designer">Designer (Desainer)</option>
                <option value="admin">Admin (Akses Penuh)</option>
              </select>
            </div>
          ` : ''}

          <button type="submit"
            class="w-full py-2.5 rounded-xl bg-[#F26A38] hover:bg-[#d9592b] text-white font-bold text-sm transition shadow-sm">
            ${isLogin ? 'Masuk' : 'Daftar Sekarang'}
          </button>
        </form>

        <div class="text-center text-xs text-gray-500 pt-2 border-t border-[#EAE4DF]">
          ${isLogin
            ? `Belum punya akun? <button type="button" onclick="window.appActions.setAuthMode('register')" class="text-[#F26A38] font-bold hover:underline">Daftar di sini</button>`
            : `Sudah punya akun? <button type="button" onclick="window.appActions.setAuthMode('login')" class="text-[#F26A38] font-bold hover:underline">Masuk di sini</button>`
          }
        </div>
      </div>
    </div>
  `;
}