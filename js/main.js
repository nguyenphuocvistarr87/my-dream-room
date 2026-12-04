// js/main.js
import * as THREE from 'three';
import { createRoomScene } from './sceneSetup.js';
import { createRoomItemManager } from './itemManager.js';
import { createChibiCharacter } from './chibiCharacter.js';
import { GRID_CONFIG, ROOM_SIZE } from './gridSystem.js';
import {
  WALL_PALETTE_20,
  TILE_PALETTE_20,
  SHOP_CATEGORIES,
  DECOR_SUBCATEGORIES,
  SHOP_CATALOG,
  CHIBI_CHARACTER_PRESETS,
  getCharacterPresetById,
  loadPlayerState,
  savePlayerState,
  savePlayerStateCloud,
  hydratePlayerStateFromCloud,
  fetchRemoteShopCatalog,
  onRemoteShopUpdated,
  resetPlayerState,
  hasAccountHouse,
} from './gameStore.js';
import {
  validatePassword,
  getCurrentSession,
  logoutSession,
  registerLocalAccount,
  loginLocalAccount,
  getSavedGoogleAccounts,
  loginOrRegisterGoogle,
  resetPasswordWithIdentity,
} from './authManager.js';
import { supabase } from './supabaseClient.js';

const container = document.getElementById('canvas-container');
const {
  renderer,
  controls,
  scene,
  camera,
  sharedDecorGroup,
  rooms,
  getActiveIndex,
  setActiveIndex,
  nextRoom,
  prevRoom,
  enterCharacterStage,
  exitCharacterStage,
  enterRoom,
  exitRoom,
  setActiveRoomLocked,
  setActiveRoomWallColor,
  setActiveRoomTileColor,
  updateScene,
} = createRoomScene(container);

// Các phần tử UI Đăng nhập / Đăng ký / Quên mật khẩu
const authOverlayEl = document.getElementById('auth-overlay');
const authTabLoginBtn = document.getElementById('auth-tab-login');
const authTabRegisterBtn = document.getElementById('auth-tab-register');
const authErrorBoxEl = document.getElementById('auth-error-box');
const authLoginFormEl = document.getElementById('auth-login-form');
const authRegisterFormEl = document.getElementById('auth-register-form');
const loginUsernameEl = document.getElementById('login-username');
const loginPasswordEl = document.getElementById('login-password');
const loginRememberUsernameEl = document.getElementById('login-remember-username');
const btnOpenForgotPw = document.getElementById('btn-open-forgot-pw');
const forgotPwModalEl = document.getElementById('forgot-pw-modal');
const btnCloseForgotPw = document.getElementById('btn-close-forgot-pw');
const fpUsernameEl = document.getElementById('fp-username');
const fpCharNameEl = document.getElementById('fp-char-name');
const fpNewPasswordEl = document.getElementById('fp-new-password');
const fpConfirmPasswordEl = document.getElementById('fp-confirm-password');
const fpStatusEl = document.getElementById('fp-status');
const btnSubmitForgotPw = document.getElementById('btn-submit-forgot-pw');

const regUsernameEl = document.getElementById('reg-username');
const regPasswordEl = document.getElementById('reg-password');
const regConfirmEl = document.getElementById('reg-confirm');
const ruleLenEl = document.getElementById('rule-len');
const ruleUpperEl = document.getElementById('rule-upper');
const ruleLowerEl = document.getElementById('rule-lower');
const ruleNumEl = document.getElementById('rule-num');
const btnGoogleAuth = document.getElementById('btn-google-auth');
const googleBtnTextEl = document.getElementById('google-btn-text');

const googleModalEl = document.getElementById('google-modal');
const btnCloseGoogleModal = document.getElementById('btn-close-google-modal');
const googleSavedListEl = document.getElementById('google-saved-list');
const googleEmailFormEl = document.getElementById('google-email-form');
const googleEmailInputEl = document.getElementById('google-email-input');

// Các phần tử UI HUD & Game
const hudTopEl = document.getElementById('hud-top');
const roomTitleBoxEl = document.getElementById('room-title-box');
const pageLabelEl = document.getElementById('page-label');
const roomNameEl = document.getElementById('room-name');
const roomSubtitleEl = document.getElementById('room-subtitle');
const visitBannerEl = document.getElementById('visit-banner');
const btnLogout = document.getElementById('btn-logout');

// UI Bước 1: Tạo nhân vật trên Bục tròn 3D + Hàng nhân vật chờ 2 bên
const btnCharPrev = document.getElementById('btn-char-prev');
const btnCharNext = document.getElementById('btn-char-next');
const charSelectDockEl = document.getElementById('character-select-dock');
const btnGenderMale = document.getElementById('btn-gender-male');
const btnGenderFemale = document.getElementById('btn-gender-female');
const charPresetBadgeEl = document.getElementById('char-preset-badge');
const charNameInputEl = document.getElementById('char-name-input');
const charNameCountEl = document.getElementById('char-name-count');
const btnRandomName = document.getElementById('btn-random-name');
const btnConfirmCharacter = document.getElementById('btn-confirm-character');

// UI Bước 2: Chọn phòng
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const selectDockEl = document.getElementById('select-dock');
const btnBackToChar = document.getElementById('btn-back-to-char');
const btnEnterRoom = document.getElementById('btn-enter-room');
const dotsContainerEl = document.getElementById('room-dots');

// UI Bước 3: Trong phòng chơi
const roomDockEl = document.getElementById('room-dock');
const btnToggleLock = document.getElementById('btn-toggle-lock');
const btnOpenThemes = document.getElementById('btn-open-themes');
const themesDrawerEl = document.getElementById('themes-drawer');
const themesListEl = document.getElementById('themes-list');
const btnResetAccount = document.getElementById('btn-reset-account');
const btnOpenChat = document.getElementById('btn-open-chat');
const btnOpenShop = document.getElementById('btn-open-shop');
const btnOpenWardrobe = document.getElementById('btn-open-wardrobe');
const btnOpenFriends = document.getElementById('btn-open-friends');
const btnOpenTasks = document.getElementById('btn-open-tasks');
const btnGoHome = document.getElementById('btn-go-home');

const shopDrawerEl = document.getElementById('shop-drawer');
const shopTabsEl = document.getElementById('shop-tabs');
const decorSubbarEl = document.getElementById('decor-subbar');
const shopContentEl = document.getElementById('shop-content');
const shopPrevPageBtn = document.getElementById('shop-prev-page');
const shopNextPageBtn = document.getElementById('shop-next-page');
const shopPageIndicatorEl = document.getElementById('shop-page-indicator');

const wardrobeDrawerEl = document.getElementById('wardrobe-drawer');
const wardrobeTabsEl = document.getElementById('wardrobe-tabs');
const wardrobeContentEl = document.getElementById('wardrobe-content');
const wardrobePrevPageBtn = document.getElementById('wardrobe-prev-page');
const wardrobeNextPageBtn = document.getElementById('wardrobe-next-page');
const wardrobePageIndicatorEl = document.getElementById('wardrobe-page-indicator');

const friendsDrawerEl = document.getElementById('friends-drawer');
const friendSearchInputEl = document.getElementById('friend-search-input');
const btnFriendSearch = document.getElementById('btn-friend-search');
const friendsListEl = document.getElementById('friends-list');
const btnFriendsScroll = document.getElementById('btn-friends-scroll');

const tasksDrawerEl = document.getElementById('tasks-drawer');
const tasksBodyEl = document.getElementById('tasks-body');

const chatDrawerEl = document.getElementById('chat-drawer');
const chatMessagesEl = document.getElementById('chat-messages');
const chatFormEl = document.getElementById('chat-form');
const chatInputEl = document.getElementById('chat-input');

const placementBarEl = document.getElementById('placement-bar');
const placementLabelEl = document.getElementById('placement-label');
const btnItemRotate = document.getElementById('btn-item-rotate');
const btnItemConfirm = document.getElementById('btn-item-confirm');
const btnItemDelete = document.getElementById('btn-item-delete');
const btnItemCancel = document.getElementById('btn-item-cancel');

const REMEMBERED_USERNAME_KEY = 'MY_DREAM_ROOM_REMEMBER_USER_V1';

// Phiên đăng nhập & dữ liệu người chơi theo từng tài khoản
let currentSession = null;
let resolvedAuthUid = null;
let playerState = loadPlayerState(rooms[0]?.id || 'spring', null);
let authMode = 'login';
let isSubmittingAuth = false;

function resetFriendSearchState() {
  searchFriendResults = [];
  if (friendSearchInputEl) {
    friendSearchInputEl.value = '';
  }
}

function persistState(syncCloud = true) {
  if (!currentSession) return;
  const uid = getMyAuthUid() || currentSession.accountId;
  savePlayerState(playerState, uid);
  if (syncCloud) {
    savePlayerStateCloud(playerState, uid).catch(() => {});
  }
}

// Trạng thái điều khiển
let appStage = 'auth'; // 'auth' | 'select_char' | 'select_room' | 'in_room'
let visitingFriend = null;
let previewThemeId = null;
let activeEditDrawer = null;

// Trạng thái nhân vật đang chọn ở Bước 1
let draftGender = 'female';
let draftPresetIndex = 0;
let draftCharName = '';

const RANDOM_NAMES = {
  male: ['MinhKhôi', 'HoàngNam', 'TuấnKiệt', 'GiaBảo', 'BảoLong', 'AnhKhoa', 'ThiênÂn', 'NhậtMinh'],
  female: ['BảoNgọc', 'GiaHân', 'ThảoVy', 'MinhAnh', 'KhánhVy', 'NgọcNhi', 'BíchNgọc', 'AnNhiên'],
};

// Lưu trạng thái xem thử tường / gạch trong Shop
let previewShopItemId = null;
let previewWallHex = null;
let previewTileHex = null;

let activeShopCat = 'wall';
let activeDecorSub = 'all';
let shopPage = 0;

let activeWardrobeCat = 'all';
let wardrobePage = 0;
const SHOP_ITEMS_PER_PAGE = 4;

// Chat & Bạn bè trực tuyến qua Supabase + Realtime
let activeChatTab = 'global';
let privateChatTarget = null; // { userId, charName }
let globalSessionStartIso = new Date().toISOString();
const globalMessages = [
  { sender: 'Hệ thống', text: 'Chào mừng đến với kênh Chat Cộng Đồng MY DREAM ROOM!' },
];
const roomMessagesMap = {
  my_room: [{ sender: 'Hệ thống', text: 'Kênh chat riêng trong phòng của bạn.' }],
};

function resetLocalChatBuffers() {
  globalSessionStartIso = new Date().toISOString();
  globalMessages.splice(0, globalMessages.length, {
    sender: 'Hệ thống',
    text: 'Chào mừng đến với kênh Chat Cộng Đồng MY DREAM ROOM!',
  });
  Object.keys(roomMessagesMap).forEach((key) => {
    delete roomMessagesMap[key];
  });
  roomMessagesMap.my_room = [
    { sender: 'Hệ thống', text: 'Kênh chat riêng trong phòng của bạn.' },
  ];
}

function extractFriendRoomPayload(prof = {}, fallbackFriend = {}) {
  const rawRoom = prof.room_data || {};
  const innerRoom = rawRoom.room && typeof rawRoom.room === 'object' ? rawRoom.room : rawRoom;
  const lockObj = prof.room_lock || rawRoom.roomLock || {};

  const themeId =
    lockObj.activeThemeId ||
    lockObj.selectedRoomId ||
    innerRoom.roomId ||
    rawRoom.roomId ||
    'spring';

  const roomIndex = Math.max(
    0,
    rooms.findIndex((rm) => rm.id === themeId)
  );

  const placedItems = Array.isArray(innerRoom.placedItems)
    ? innerRoom.placedItems
    : Array.isArray(rawRoom.placedItems)
      ? rawRoom.placedItems
      : Array.isArray(fallbackFriend.placedItems)
        ? fallbackFriend.placedItems
        : [];

  return {
    roomIndex,
    isLocked: Boolean(innerRoom.isDoorLocked ?? rawRoom.isDoorLocked ?? fallbackFriend.isLocked),
    wallColor: innerRoom.wallColor || rawRoom.wallColor || fallbackFriend.wallColor || '#fff5f8',
    tileColor: innerRoom.tileColor || rawRoom.tileColor || fallbackFriend.tileColor || '#ffffff',
    placedItems,
  };
}

let onlineFriends = [];
let pendingIncomingRequests = [];
let pendingOutgoingIds = new Set();
let searchFriendResults = [];
let realtimeChannel = null;

async function resolveSupabaseAuthUid(session) {
  try {
    const { data } = await supabase.auth.getSession();
    if (data?.session?.user?.id) {
      return data.session.user.id;
    }
  } catch {
    // Bỏ qua nếu chưa có session auth
  }
  return session?.supabaseUserId || session?.user?.id || session?.accountId || null;
}

function getMyAuthUid() {
  return (
    resolvedAuthUid ||
    currentSession?.supabaseUserId ||
    currentSession?.user?.id ||
    currentSession?.accountId ||
    null
  );
}

function buildPrivateChannelKey(uidA, uidB) {
  if (!uidA || !uidB) return 'dm_guest';
  const [first, second] = [String(uidA), String(uidB)].sort();
  return `dm_${first}_${second}`;
}

function getActiveChatChannel() {
  if (activeChatTab === 'global') return 'global';
  if (activeChatTab === 'private') {
    const myUid = getMyAuthUid();
    const targetId = privateChatTarget?.userId || visitingFriend?.ownerId || '';
    return targetId ? buildPrivateChannelKey(myUid, targetId) : 'dm_none';
  }
  if (visitingFriend?.ownerId) return `room:${visitingFriend.ownerId}`;
  const myUid = getMyAuthUid();
  return myUid ? `room:${myUid}` : 'room:my_room';
}

async function openPrivateChatWith({ userId, charName }) {
  const myUid = getMyAuthUid();
  if (!userId || userId === myUid) {
    showBanner('Đây là nhân vật của bạn, hãy chọn người chơi khác để chat riêng!', true);
    return;
  }
  privateChatTarget = {
    userId,
    charName: charName || 'Người chơi',
  };
  activeChatTab = 'private';
  closeAllDrawers();
  await loadChatHistoryFromCloud(getActiveChatChannel());
  renderChat();
  chatDrawerEl.classList.remove('is-hidden');
  chatInputEl?.focus();
}

function updateFriendsButtonBadge() {
  if (!btnOpenFriends) return;
  const count = pendingIncomingRequests.length;
  if (count > 0) {
    btnOpenFriends.innerHTML = `👥 Bạn bè <span style="display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;margin-left:4px;border-radius:999px;background:#ef4444;color:#ffffff;font-size:11px;font-weight:800;box-shadow:0 2px 6px rgba(239,68,68,0.45);">${count}</span>`;
    btnOpenFriends.style.background = '#fef2f2';
    btnOpenFriends.style.borderColor = '#fecaca';
  } else {
    btnOpenFriends.textContent = '👥 Bạn bè';
    btnOpenFriends.style.background = '';
    btnOpenFriends.style.borderColor = '';
  }
}

async function isCharacterNameTaken(name, excludeUserId = null) {
  const clean = String(name || '').trim();
  if (!clean) return false;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, character_name, character_data')
      .ilike('character_name', clean)
      .limit(10);

    if (error || !Array.isArray(data)) return false;
    return data.some((row) => {
      if (excludeUserId && row.id === excludeUserId) return false;
      const existingName = (row.character_name || row.character_data?.name || '').trim().toLowerCase();
      return existingName === clean.toLowerCase();
    });
  } catch {
    return false;
  }
}

async function loadFriendsDataFromCloud() {
  const myUid = getMyAuthUid();
  if (!myUid) return;

  try {
    const [sentRes, recvRes] = await Promise.all([
      supabase
        .from('friendships')
        .select('id, requester_id, addressee_id, status')
        .eq('requester_id', myUid),
      supabase
        .from('friendships')
        .select('id, requester_id, addressee_id, status')
        .eq('addressee_id', myUid),
    ]);

    if (sentRes.error || recvRes.error) {
      return;
    }

    const rels = [...(sentRes.data || []), ...(recvRes.data || [])];

    const otherIds = new Set();
    rels.forEach((r) => {
      if (r.requester_id !== myUid) otherIds.add(r.requester_id);
      if (r.addressee_id !== myUid) otherIds.add(r.addressee_id);
    });

    const profileMap = new Map();
    if (otherIds.size > 0) {
      const { data: profs } = await supabase
        .from('profiles')
        .select('id, username, character_name, character_data, room_lock, room_data')
        .in('id', Array.from(otherIds));

      (profs || []).forEach((p) => {
        profileMap.set(p.id, p);
      });
    }

    const accepted = [];
    const incoming = [];
    const outgoing = new Set();

    rels.forEach((r) => {
      const isRequester = r.requester_id === myUid;
      const otherId = isRequester ? r.addressee_id : r.requester_id;
      const prof = profileMap.get(otherId) || {};
      const charName = prof.character_name || prof.character_data?.name || prof.username || 'Người chơi';
      const roomPayload = extractFriendRoomPayload(prof);

      if (r.status === 'accepted') {
        accepted.push({
          id: otherId,
          ownerId: otherId,
          name: `Nhà ${charName}`,
          charName,
          roomIndex: roomPayload.roomIndex,
          isLocked: roomPayload.isLocked,
          wallColor: roomPayload.wallColor,
          tileColor: roomPayload.tileColor,
          placedItems: roomPayload.placedItems,
          characterData: prof.character_data || null,
        });
      } else if (r.status === 'pending') {
        if (isRequester) {
          outgoing.add(otherId);
        } else {
          incoming.push({
            friendshipId: r.id,
            requesterId: otherId,
            charName,
          });
        }
      }
    });

    onlineFriends = accepted;
    pendingIncomingRequests = incoming;
    pendingOutgoingIds = outgoing;
    updateFriendsButtonBadge();
  } catch {
    // Bỏ qua nếu mất kết nối tạm thời
  }
}

async function searchPlayersToAdd(keyword) {
  const myUid = getMyAuthUid();
  const q = String(keyword || '').trim().replace(/[%_,()]/g, '');
  if (!myUid || !q) {
    searchFriendResults = [];
    renderFriendsList();
    return;
  }

  try {
    const byCharName = await supabase
      .from('profiles')
      .select('id, username, character_name, character_data')
      .ilike('character_name', `%${q}%`)
      .neq('id', myUid)
      .limit(10);

    const byUsername = await supabase
      .from('profiles')
      .select('id, username, character_name, character_data')
      .ilike('username', `%${q}%`)
      .neq('id', myUid)
      .limit(10);

    if (byCharName.error && byUsername.error) {
      showBanner('Không thể tìm kiếm người chơi lúc này.', true);
      return;
    }

    const merged = new Map();
    [...(byCharName.data || []), ...(byUsername.data || [])].forEach((p) => {
      if (p?.id) merged.set(p.id, p);
    });

    searchFriendResults = Array.from(merged.values()).map((p) => ({
      id: p.id,
      charName: p.character_name || p.character_data?.name || p.username || 'Người chơi',
      username: p.username || '',
    }));

    if (searchFriendResults.length === 0) {
      showBanner(`Không tìm thấy người chơi nào khớp "${q}".`);
    }
    renderFriendsList();
  } catch {
    showBanner('Lỗi kết nối khi tìm bạn bè.', true);
  }
}

async function sendFriendRequest(targetUserId) {
  const myUid = getMyAuthUid();
  if (!myUid || !targetUserId || targetUserId === myUid) return;

  const { error } = await supabase.from('friendships').insert({
    requester_id: myUid,
    addressee_id: targetUserId,
    status: 'pending',
  });

  if (error) {
    showBanner('Lời mời đã được gửi trước đó hoặc đang chờ phản hồi!', true);
    return;
  }

  pendingOutgoingIds.add(targetUserId);
  showBanner('Đã gửi lời mời kết bạn — chờ người kia chấp nhận!');
  await loadFriendsDataFromCloud();
  renderFriendsList();
}

async function acceptFriendRequest(friendshipId, requesterName = 'Người chơi') {
  const { error } = await supabase
    .from('friendships')
    .update({ status: 'accepted' })
    .eq('id', friendshipId);

  if (error) {
    showBanner('Không thể chấp nhận lời mời lúc này.', true);
    return;
  }

  showBanner(`🎉 Bạn và ${requesterName} đã trở thành bạn bè!`);
  await loadFriendsDataFromCloud();
  renderFriendsList();
}

async function declineFriendRequest(friendshipId) {
  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('id', friendshipId);

  if (error) {
    showBanner('Không thể từ chối lời mời lúc này.', true);
    return;
  }

  showBanner('Đã từ chối lời mời kết bạn.');
  await loadFriendsDataFromCloud();
  renderFriendsList();
}

async function loadChatHistoryFromCloud(channel) {
  try {
    let query = supabase
      .from('chat_messages')
      .select('id, sender_id, sender_name, channel, content, created_at')
      .eq('channel', channel)
      .order('created_at', { ascending: true })
      .limit(50);

    if (channel === 'global') {
      query = query.gte('created_at', globalSessionStartIso);
    }

    const { data, error } = await query;

    if (error || !Array.isArray(data)) return;
    const myUid = getMyAuthUid();
    const mapped = data.map((row) => ({
      id: row.id,
      sender: row.sender_name || 'Người chơi',
      text: row.content || '',
      isMe: Boolean(myUid && row.sender_id && row.sender_id === myUid),
    }));

    if (channel === 'global') {
      const welcome = {
        sender: 'Hệ thống',
        text: 'Chào mừng đến với kênh Chat Cộng Đồng MY DREAM ROOM!',
      };
      globalMessages.splice(0, globalMessages.length, welcome, ...mapped);
    } else {
      roomMessagesMap[channel] = mapped;
    }
  } catch {
    // Bỏ qua nếu chưa có dữ liệu
  }
}

function subscribeRealtimeSocial() {
  if (realtimeChannel) {
    supabase.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }
  if (subscribeRealtimeSocial._pollTimer) {
    clearInterval(subscribeRealtimeSocial._pollTimer);
    subscribeRealtimeSocial._pollTimer = null;
  }

  const myUid = getMyAuthUid();
  if (!myUid) return;

  realtimeChannel = supabase
    .channel(`dream-room-social-${myUid}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'chat_messages' },
      (payload) => {
        const row = payload.new;
        if (!row) return;
        const msg = {
          id: row.id,
          sender: row.sender_name || 'Người chơi',
          text: row.content || '',
          isMe: Boolean(row.sender_id && row.sender_id === myUid),
        };
        if (row.channel === 'global') {
          if (!globalMessages.some((m) => m.id === msg.id)) {
            globalMessages.push(msg);
          }
        } else if (row.channel) {
          if (!roomMessagesMap[row.channel]) roomMessagesMap[row.channel] = [];
          if (!roomMessagesMap[row.channel].some((m) => m.id === msg.id)) {
            roomMessagesMap[row.channel].push(msg);
          }
        }
        if (!chatDrawerEl.classList.contains('is-hidden')) {
          renderChat();
        }
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'friendships' },
      async (payload) => {
        const row = payload?.new || payload?.old;
        if (row && row.requester_id !== myUid && row.addressee_id !== myUid) {
          return;
        }
        const prevIncomingIds = new Set(pendingIncomingRequests.map((x) => x.friendshipId));
        await loadFriendsDataFromCloud();

        const newIncoming = pendingIncomingRequests.find(
          (req) => !prevIncomingIds.has(req.friendshipId)
        );
        if (newIncoming && payload?.eventType === 'INSERT') {
          showBanner(`📩 ${newIncoming.charName} gửi lời mời kết bạn! Vào "Bạn bè" để đồng ý.`);
        }

        if (!friendsDrawerEl.classList.contains('is-hidden')) {
          renderFriendsList();
        }
      }
    )
    .subscribe();

  subscribeRealtimeSocial._pollTimer = setInterval(async () => {
    if (!getMyAuthUid() || appStage === 'auth') return;
    const prevIncomingIds = new Set(pendingIncomingRequests.map((x) => x.friendshipId));
    await loadFriendsDataFromCloud();
    const newIncoming = pendingIncomingRequests.find(
      (req) => !prevIncomingIds.has(req.friendshipId)
    );
    if (newIncoming) {
      showBanner(`📩 ${newIncoming.charName} vừa gửi lời mời kết bạn! Mở "Bạn bè" để đồng ý.`);
    }
    if (!friendsDrawerEl.classList.contains('is-hidden')) {
      renderFriendsList();
    }
  }, 5000);
}

const chibi = createChibiCharacter();
const friendChibi = createChibiCharacter();
friendChibi.setVisible(false);

// ===== HÀNG NHÂN VẬT CHỜ LƯỚT MƯỢT LÊN BỤC TRÒN (BƯỚC 1) =====
const CHAR_SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const CHAR_SCREEN_BACK = new THREE.Vector3(-1, 0, -1).normalize();
const charCarouselGroup = new THREE.Group();
charCarouselGroup.visible = false;
scene.add(charCarouselGroup);

const charCarouselPool = Array.from({ length: 10 }, () => {
  const c = createChibiCharacter();
  c.setShowcaseMode(true);
  c.setRotationY(Math.PI * 0.25);
  charCarouselGroup.add(c.group);
  return c;
});

function getCarouselTargetForRel(rel) {
  if (rel === 0) {
    return {
      pos: new THREE.Vector3(0, -0.01, 0),
      scale: 1.75,
    };
  }
  const absRel = Math.abs(rel);
  const sign = Math.sign(rel);
  const dist = absRel === 1 ? 2.55 : 2.55 + (absRel - 1) * 1.75;
  const pos = new THREE.Vector3(0, -0.42 - (absRel - 1) * 0.12, 0)
    .addScaledVector(CHAR_SCREEN_RIGHT, sign * dist)
    .addScaledVector(CHAR_SCREEN_BACK, absRel * 0.85);
  const scale = absRel === 1 ? 1.15 : absRel === 2 ? 0.94 : 0.76;
  return { pos, scale };
}

function getCircularRel(idx, activeIdx, total) {
  let rel = idx - activeIdx;
  if (rel > total / 2) rel -= total;
  if (rel < -total / 2) rel += total;
  return rel;
}

function applyCarouselGenderPresets(snap = false) {
  const list = CHIBI_CHARACTER_PRESETS[draftGender] || CHIBI_CHARACTER_PRESETS.female;
  const total = charCarouselPool.length;
  const displayName = draftCharName || 'Bé Chibi';

  charCarouselPool.forEach((charObj, idx) => {
    charObj.applyPreset(list[idx]);
    charObj.setName(displayName);
    charObj.setRotationY(Math.PI * 0.25);
    const rel = getCircularRel(idx, draftPresetIndex, total);
    charObj.setNameVisible(rel === 0);

    if (snap) {
      const visible = Math.abs(rel) <= 3;
      charObj.setVisible(visible);
      if (visible) {
        const { pos, scale } = getCarouselTargetForRel(rel);
        charObj.group.position.copy(pos);
        charObj.group.scale.setScalar(scale);
      }
    }
  });
}

function updateCharCarousel(dt, elapsed) {
  if (!charCarouselGroup.visible) return;
  const total = charCarouselPool.length;
  const lerpSpeed = 0.13;

  charCarouselPool.forEach((charObj, idx) => {
    const rel = getCircularRel(idx, draftPresetIndex, total);
    const isVisible = Math.abs(rel) <= 3;
    const wasVisible = charObj.group.visible;

    charObj.setVisible(isVisible);
    charObj.setNameVisible(rel === 0);
    if (!isVisible) return;

    const { pos, scale } = getCarouselTargetForRel(rel);
    if (!wasVisible) {
      charObj.group.position.copy(pos);
      charObj.group.scale.setScalar(scale);
    } else {
      charObj.group.position.lerp(pos, lerpSpeed);
      const nextScale = THREE.MathUtils.lerp(charObj.group.scale.x, scale, lerpSpeed);
      charObj.group.scale.setScalar(nextScale);
    }
    charObj.setRotationY(Math.PI * 0.25);
    charObj.update(dt, elapsed);
  });
}

const itemManager = createRoomItemManager({
  scene,
  camera,
  renderer,
  sharedDecorGroup,
});

function resetShopColorPreview() {
  if (previewWallHex !== null) {
    setActiveRoomWallColor(playerState.room.wallColor);
    previewWallHex = null;
  }
  if (previewTileHex !== null) {
    setActiveRoomTileColor(playerState.room.tileColor);
    previewTileHex = null;
  }
  previewShopItemId = null;
}

function syncPlacementBar() {
  if (visitingFriend || appStage !== 'in_room') {
    placementBarEl.classList.add('is-hidden');
    return;
  }

  const isDrawerOpen =
    !shopDrawerEl.classList.contains('is-hidden') ||
    !wardrobeDrawerEl.classList.contains('is-hidden');
  placementBarEl.style.bottom = isDrawerOpen ? '320px' : '76px';
  placementBarEl.style.zIndex = '60';

  if (itemManager.isPlacing()) {
    placementBarEl.classList.remove('is-hidden');
    btnItemConfirm.classList.remove('is-hidden');
    btnItemDelete.classList.add('is-hidden');

    if (itemManager.isPreviewPlacement()) {
      const def = itemManager.getActivePlacementDef();
      const priceStr = def ? formatPriceLabel(def) : '';
      placementLabelEl.textContent = `👀 Xem thử: ${def?.name || ''}`;
      btnItemConfirm.textContent = `🛒 Mua & Đặt (${priceStr})`;
    } else {
      placementLabelEl.textContent = 'Kéo tới chỗ đặt rồi bấm ✅';
      btnItemConfirm.textContent = '✅ Đặt xuống';
    }
  } else if (itemManager.getSelectedUid()) {
    placementBarEl.classList.remove('is-hidden');
    placementLabelEl.textContent = '✨ Đang chọn đồ';
    btnItemConfirm.classList.add('is-hidden');
    btnItemDelete.classList.remove('is-hidden');
  } else {
    placementBarEl.classList.add('is-hidden');
  }
}

itemManager.onChange(() => {
  sharedDecorGroup.add(chibi.group);
  if (visitingFriend && friendChibi.group.visible) {
    sharedDecorGroup.add(friendChibi.group);
  }
  chibi.setObstacles(itemManager.getFloorObstacles(), ROOM_SIZE);
  chibi.ensureNotStuck();

  if (!visitingFriend) {
    playerState.room.placedItems = itemManager.exportPlacedRecords();
    persistState(true);
    syncPlacementBar();
    if (!wardrobeDrawerEl.classList.contains('is-hidden')) {
      renderWardrobePage();
    }
  }
});

const dotButtons = rooms.map((room, idx) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'dot-btn';
  dot.setAttribute('aria-label', room.roomName);
  dot.addEventListener('click', () => {
    setActiveIndex(idx);
    syncSelectUI();
  });
  dotsContainerEl.appendChild(dot);
  return dot;
});

function syncWalletUI(syncCloud = true) {
  document.getElementById('val-diamonds').textContent = playerState.wallet.diamonds;
  document.getElementById('val-crystals').textContent = playerState.wallet.crystals;
  persistState(syncCloud);
}

function showBanner(msg, isError = false) {
  visitBannerEl.textContent = msg;
  visitBannerEl.style.background = isError
    ? 'rgba(255, 240, 242, 0.96)'
    : 'rgba(240, 253, 244, 0.96)';
  visitBannerEl.style.color = isError ? '#b91c1c' : '#15803d';
  visitBannerEl.style.borderColor = isError ? '#fecdd3' : '#bbf7d0';
  visitBannerEl.classList.remove('is-hidden');
  clearTimeout(showBanner._timer);
  showBanner._timer = setTimeout(() => {
    if (!visitingFriend || !visitingFriend.isLocked) {
      visitBannerEl.classList.add('is-hidden');
    }
  }, 3200);
}

function canAfford(currency, price) {
  if (!price || price <= 0) return true;
  if (currency === 'diamonds') return playerState.wallet.diamonds >= price;
  return playerState.wallet.crystals >= price;
}

function spendCurrency(currency, price) {
  if (!price || price <= 0) return true;
  if (!canAfford(currency, price)) return false;
  if (currency === 'diamonds') playerState.wallet.diamonds -= price;
  else playerState.wallet.crystals -= price;
  syncWalletUI(true);
  return true;
}

function formatPriceLabel(item) {
  if (!item.price || item.price <= 0) return 'Miễn phí';
  if (item.currency === 'diamonds') return `💎 ${item.price}`;
  return `✦ ${item.price} Tinh Thạch`;
}

function closeAllDrawers() {
  shopDrawerEl.classList.add('is-hidden');
  wardrobeDrawerEl.classList.add('is-hidden');
  friendsDrawerEl.classList.add('is-hidden');
  tasksDrawerEl.classList.add('is-hidden');
  chatDrawerEl.classList.add('is-hidden');
  themesDrawerEl.classList.add('is-hidden');

  resetShopColorPreview();
  activeEditDrawer = null;
  itemManager.setEditMode(false);
  syncPlacementBar();

  if (!visitingFriend && previewThemeId && previewThemeId !== playerState.roomLock.activeThemeId) {
    const savedIdx = rooms.findIndex((r) => r.id === playerState.roomLock.activeThemeId);
    if (savedIdx >= 0) {
      setActiveIndex(savedIdx);
      setActiveRoomWallColor(playerState.room.wallColor);
      setActiveRoomTileColor(playerState.room.tileColor);
      setActiveRoomLocked(playerState.room.isDoorLocked);
      const savedRoom = rooms[savedIdx];
      roomNameEl.textContent = savedRoom.roomName;
      roomSubtitleEl.textContent = `Đã chốt loại phòng • ${savedRoom.seasonLabel}`;
    }
  }
  previewThemeId = null;
}

function restoreActiveEditDrawer() {
  if (activeEditDrawer === 'shop') {
    renderShopTabs();
    renderDecorSubbar();
    renderShopPage();
    shopDrawerEl.classList.remove('is-hidden');
  } else if (activeEditDrawer === 'wardrobe') {
    renderWardrobeTabs();
    renderWardrobePage();
    wardrobeDrawerEl.classList.remove('is-hidden');
  }
  syncPlacementBar();
}

function showAuthError(msg) {
  if (!msg) {
    authErrorBoxEl.classList.add('is-hidden');
    authErrorBoxEl.textContent = '';
    return;
  }
  authErrorBoxEl.textContent = msg;
  authErrorBoxEl.classList.remove('is-hidden');
}

function setAuthTab(mode) {
  authMode = mode;
  isSubmittingAuth = false;
  showAuthError('');
  const isLogin = mode === 'login';
  authTabLoginBtn.classList.toggle('is-active', isLogin);
  authTabRegisterBtn.classList.toggle('is-active', !isLogin);
  authLoginFormEl.classList.toggle('is-hidden', !isLogin);
  authRegisterFormEl.classList.toggle('is-hidden', isLogin);
  googleBtnTextEl.textContent = isLogin ? 'Đăng nhập bằng Google' : 'Đăng ký bằng Google';
}

function updatePasswordRuleHints(pw) {
  const r = validatePassword(pw);
  ruleLenEl.classList.toggle('is-ok', r.hasMinLen);
  ruleLenEl.textContent = `${r.hasMinLen ? '✅' : '○'} Ít nhất 6 ký tự`;

  ruleUpperEl.classList.toggle('is-ok', r.hasUpper);
  ruleUpperEl.textContent = `${r.hasUpper ? '✅' : '○'} Có 1 chữ HOA (A-Z)`;

  ruleLowerEl.classList.toggle('is-ok', r.hasLower);
  ruleLowerEl.textContent = `${r.hasLower ? '✅' : '○'} Có 1 chữ thường (a-z)`;

  ruleNumEl.classList.toggle('is-ok', r.hasNumber);
  ruleNumEl.textContent = `${r.hasNumber ? '✅' : '○'} Có 1 chữ số (0-9)`;
}

function setForgotStatus(msg, isError = false) {
  if (!fpStatusEl) return;
  fpStatusEl.textContent = msg;
  fpStatusEl.style.color = isError ? '#b91c1c' : '#15803d';
}

function openAuthScreen() {
  appStage = 'auth';
  isSubmittingAuth = false;
  closeAllDrawers();
  resetFriendSearchState();
  resetLocalChatBuffers();
  privateChatTarget = null;
  onlineFriends = [];
  pendingIncomingRequests = [];
  pendingOutgoingIds = new Set();
  updateFriendsButtonBadge();

  charCarouselGroup.visible = false;
  chibi.setVisible(false);
  friendChibi.setVisible(false);
  itemManager.syncFromPlacedList([]);
  itemManager.setEditMode(false);

  setActiveIndex(0);
  enterRoom();
  setActiveRoomWallColor('#fff5f8');
  setActiveRoomTileColor('#ffffff');
  setActiveRoomLocked(false);

  hudTopEl.classList.add('is-hidden');
  roomTitleBoxEl.classList.add('is-hidden');
  visitBannerEl.classList.add('is-hidden');
  btnCharPrev.classList.add('is-hidden');
  btnCharNext.classList.add('is-hidden');
  charSelectDockEl.classList.add('is-hidden');
  btnPrev.classList.add('is-hidden');
  btnNext.classList.add('is-hidden');
  selectDockEl.classList.add('is-hidden');
  roomDockEl.classList.add('is-hidden');
  placementBarEl.classList.add('is-hidden');

  googleModalEl.classList.add('is-hidden');
  forgotPwModalEl?.classList.add('is-hidden');
  authOverlayEl.classList.remove('is-hidden');
  setAuthTab('login');

  const savedUser = localStorage.getItem(REMEMBERED_USERNAME_KEY) || '';
  if (loginUsernameEl) {
    loginUsernameEl.value = savedUser;
  }
  if (loginRememberUsernameEl) {
    loginRememberUsernameEl.checked = Boolean(savedUser);
  }

  updatePasswordRuleHints('');
}

async function handleAuthenticatedSession(session, isNewlyRegistered = false) {
  currentSession = session;
  resolvedAuthUid = await resolveSupabaseAuthUid(session);
  const uid = getMyAuthUid() || session.accountId;
  resetFriendSearchState();
  resetLocalChatBuffers();
  privateChatTarget = null;

  const fallbackRoomId = rooms[0]?.id || 'spring';
  playerState = await hydratePlayerStateFromCloud(fallbackRoomId, uid);

  draftGender = playerState.character.gender || 'female';
  draftCharName = playerState.character.name || '';
  const presetList = CHIBI_CHARACTER_PRESETS[draftGender] || CHIBI_CHARACTER_PRESETS.female;
  const foundIdx = presetList.findIndex((p) => p.id === playerState.character.presetId);
  draftPresetIndex = foundIdx >= 0 ? foundIdx : 0;

  authOverlayEl.classList.add('is-hidden');
  googleModalEl.classList.add('is-hidden');
  forgotPwModalEl?.classList.add('is-hidden');
  hudTopEl.classList.remove('is-hidden');
  roomTitleBoxEl.classList.remove('is-hidden');

  syncWalletUI(false);
  await loadFriendsDataFromCloud();
  subscribeRealtimeSocial();

  if (playerState.character.isCreated && playerState.roomLock.isLockedForever) {
    const activeIdx = rooms.findIndex((r) => r.id === playerState.roomLock.activeThemeId);
    if (activeIdx >= 0) setActiveIndex(activeIdx);
    openRoomWithTheme(rooms[getActiveIndex()] || rooms[0]);
    if (pendingIncomingRequests.length > 0) {
      showBanner(`📩 Bạn có ${pendingIncomingRequests.length} lời mời kết bạn! Mở "Bạn bè" để đồng ý.`);
    } else {
      showBanner(`Chào mừng ${playerState.character.name} trở về nhà!`);
    }
  } else if (playerState.character.isCreated) {
    openRoomSelectionStep();
  } else {
    openCharacterCreationStep();
    if (isNewlyRegistered) {
      showBanner('Tạo tài khoản thành công! Hãy chọn nhân vật Chibi của bạn.');
    }
  }
}

function openGoogleModal() {
  const savedList = getSavedGoogleAccounts();
  googleSavedListEl.innerHTML = '';

  if (savedList.length === 0) {
    googleSavedListEl.innerHTML =
      '<div style="font-size:12px;color:#7c6f91;text-align:center;padding:8px 4px;">Chưa có tài khoản Google nào lưu trên máy — nhập Gmail bên dưới để đăng ký nhanh!</div>';
  } else {
    savedList.forEach((acc) => {
      const hasHouse = hasAccountHouse(acc.accountId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'google-account-row';
      btn.innerHTML = `
        <div>
          <strong>${acc.displayName}</strong>
          <span>${acc.email}</span>
        </div>
        <span class="google-status-pill${hasHouse ? ' has-house' : ''}">
          ${hasHouse ? '🏠 Đã có nhà' : '✨ Tạo nhân vật'}
        </span>
      `;
      btn.addEventListener('click', async () => {
        if (isSubmittingAuth) return;
        isSubmittingAuth = true;
        try {
          const res = await loginOrRegisterGoogle({ email: acc.email, displayName: acc.displayName });
          if (res.ok) await handleAuthenticatedSession(res.session, res.isNew);
        } finally {
          isSubmittingAuth = false;
        }
      });
      googleSavedListEl.appendChild(btn);
    });
  }

  googleEmailInputEl.value = '';
  googleModalEl.classList.remove('is-hidden');
}

function syncCharacterStageUI() {
  btnGenderMale.classList.toggle('is-active', draftGender === 'male');
  btnGenderFemale.classList.toggle('is-active', draftGender === 'female');

  const list = CHIBI_CHARACTER_PRESETS[draftGender] || CHIBI_CHARACTER_PRESETS.female;
  draftPresetIndex = ((draftPresetIndex % list.length) + list.length) % list.length;
  const preset = list[draftPresetIndex];

  charCarouselPool[draftPresetIndex]?.setName(draftCharName || 'Bé Chibi');
  charPresetBadgeEl.textContent = `${draftPresetIndex + 1} / ${list.length} • ${preset.label}`;
  roomSubtitleEl.textContent = preset.summary;
}

function openCharacterCreationStep() {
  appStage = 'select_char';
  enterCharacterStage();

  chibi.setVisible(false);
  friendChibi.setVisible(false);
  charCarouselGroup.visible = true;
  applyCarouselGenderPresets(true);

  pageLabelEl.textContent = 'TẠO NHÂN VẬT';
  roomNameEl.textContent = 'Phòng Chọn Nhân Vật';
  btnConfirmCharacter.textContent = '🏡 Chọn Phòng ➔';

  btnCharPrev.classList.remove('is-hidden');
  btnCharNext.classList.remove('is-hidden');
  charSelectDockEl.classList.remove('is-hidden');

  btnPrev.classList.add('is-hidden');
  btnNext.classList.add('is-hidden');
  selectDockEl.classList.add('is-hidden');
  btnOpenThemes.classList.add('is-hidden');
  btnToggleLock.classList.add('is-hidden');
  roomDockEl.classList.add('is-hidden');

  charNameInputEl.value = draftCharName;
  charNameCountEl.textContent = `${draftCharName.length}/12`;
  syncCharacterStageUI();
}

function openRoomSelectionStep() {
  appStage = 'select_room';
  charCarouselGroup.visible = false;
  friendChibi.setVisible(false);
  exitRoom();

  const chosenPreset = getCharacterPresetById(playerState.character.presetId);
  chibi.setShowcaseMode(true);
  chibi.applyPreset(chosenPreset);
  chibi.group.scale.set(1.05, 1.05, 1.05);
  chibi.setPosition(0, 0.25, 0);
  chibi.setRotationY(Math.PI * 0.25);
  chibi.setName(playerState.character.name || draftCharName || 'Bé Chibi');
  chibi.setNameVisible(true);
  chibi.setVisible(true);
  sharedDecorGroup.add(chibi.group);
  setActiveIndex(getActiveIndex());

  pageLabelEl.textContent = 'CHỌN PHÒNG';

  btnCharPrev.classList.add('is-hidden');
  btnCharNext.classList.add('is-hidden');
  charSelectDockEl.classList.add('is-hidden');

  btnPrev.classList.remove('is-hidden');
  btnNext.classList.remove('is-hidden');
  selectDockEl.classList.remove('is-hidden');
  btnOpenThemes.classList.add('is-hidden');
  btnToggleLock.classList.add('is-hidden');
  roomDockEl.classList.add('is-hidden');

  syncSelectUI();
}

function syncSelectUI() {
  const currentIdx = getActiveIndex();
  const currentRoom = rooms[currentIdx];
  if (currentRoom) {
    roomNameEl.textContent = currentRoom.roomName;
    roomSubtitleEl.textContent = currentRoom.seasonLabel;
  }
  dotButtons.forEach((dot, idx) => {
    dot.classList.toggle('is-active', idx === currentIdx);
  });
  btnEnterRoom.textContent = 'Vào Game';
}

function syncLockButton() {
  const locked = playerState.room.isDoorLocked;
  btnToggleLock.textContent = locked ? '🔒 Đang khóa cửa' : '🔓 Đang mở cửa';
  btnToggleLock.classList.toggle('is-locked', locked);
  btnToggleLock.classList.toggle('is-open', !locked);
}

function renderShopTabs() {
  shopTabsEl.innerHTML = '';
  SHOP_CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `tab-btn${cat.id === activeShopCat ? ' is-active' : ''}`;
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      resetShopColorPreview();
      activeShopCat = cat.id;
      activeDecorSub = 'all';
      shopPage = 0;
      renderShopTabs();
      renderDecorSubbar();
      renderShopPage();
    });
    shopTabsEl.appendChild(btn);
  });
}

function renderDecorSubbar() {
  if (activeShopCat !== 'decor') {
    decorSubbarEl.classList.add('is-hidden');
    return;
  }
  decorSubbarEl.classList.remove('is-hidden');
  decorSubbarEl.innerHTML = '';
  DECOR_SUBCATEGORIES.forEach((sub) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `subcat-btn${sub.id === activeDecorSub ? ' is-active' : ''}`;
    btn.textContent = sub.label;
    btn.addEventListener('click', () => {
      activeDecorSub = sub.id;
      shopPage = 0;
      renderDecorSubbar();
      renderShopPage();
    });
    decorSubbarEl.appendChild(btn);
  });
}

function getCurrentShopItems() {
  if (activeShopCat === 'wall') return WALL_PALETTE_20;
  if (activeShopCat === 'tile') return TILE_PALETTE_20;
  const list = SHOP_CATALOG[activeShopCat] || [];
  if (activeShopCat === 'decor' && activeDecorSub !== 'all') {
    return list.filter((it) => it.subCategory === activeDecorSub);
  }
  return list;
}

function purchaseAndUseShopItem(item) {
  const alreadyOwned = playerState.room.inventory.includes(item.id);
  if (!alreadyOwned) {
    const ok = spendCurrency(item.currency, item.price);
    if (!ok) {
      showBanner('Không đủ tiền tệ để mua món này!', true);
      return;
    }
    playerState.room.inventory.push(item.id);
    persistState(true);
  }

  if (activeShopCat === 'wall') {
    previewWallHex = null;
    previewShopItemId = null;
    playerState.room.wallColor = item.hex;
    setActiveRoomWallColor(item.hex);
    persistState(true);
    showBanner(`${alreadyOwned ? 'Đã áp dụng' : 'Đã mua'} màu tường: ${item.name}`);
    renderShopPage();
  } else if (activeShopCat === 'tile') {
    previewTileHex = null;
    previewShopItemId = null;
    playerState.room.tileColor = item.hex;
    setActiveRoomTileColor(item.hex);
    persistState(true);
    showBanner(`${alreadyOwned ? 'Đã áp dụng' : 'Đã mua'} mẫu gạch: ${item.name}`);
    renderShopPage();
  } else {
    shopDrawerEl.classList.add('is-hidden');
    itemManager.startPlacement(item.id, { isPreview: false });
    syncPlacementBar();
    showBanner(
      `${alreadyOwned ? 'Lấy từ tủ' : 'Đã mua'} "${item.name}" — kéo tới chỗ đặt rồi bấm ✅ Đặt xuống!`
    );
  }
}

function renderShopPage() {
  const items = getCurrentShopItems();
  const totalPages = Math.max(1, Math.ceil(items.length / SHOP_ITEMS_PER_PAGE));
  if (shopPage >= totalPages) shopPage = totalPages - 1;
  if (shopPage < 0) shopPage = 0;

  const slice = items.slice(shopPage * SHOP_ITEMS_PER_PAGE, (shopPage + 1) * SHOP_ITEMS_PER_PAGE);
  shopContentEl.innerHTML = '';

  slice.forEach((item) => {
    const owned = playerState.room.inventory.includes(item.id);
    const isPreviewing = previewShopItemId === item.id;

    const card = document.createElement('div');
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.className = `item-card${owned ? ' is-owned' : ''}${isPreviewing ? ' is-previewing' : ''}`;

    const hasGlb = Boolean(item.modelUrl || item.model_url);
    const visual = item.hex
      ? `<span class="swatch-color" style="background:${item.hex}"></span>`
      : `<span class="item-icon-badge">${hasGlb ? '3D' : '✦'}</span>`;

    const subTag = item.supportTargets
      ? `<span style="font-size:9px;color:#76648c;">Đặt: ${item.supportTargets.join('/')}</span>`
      : `<span style="font-size:9px;color:#7c5dfa;">${isPreviewing ? '👀 Đang xem thử' : hasGlb ? '📦 Model 3D .glb' : '👆 Nhấp xem thử'}</span>`;

    const btnText = owned
      ? activeShopCat === 'wall' || activeShopCat === 'tile'
        ? 'Áp dụng'
        : 'Lấy đặt'
      : `Mua ${formatPriceLabel(item)}`;

    card.innerHTML = `
      ${visual}
      <span>${item.name}</span>
      ${subTag}
      <button type="button" class="item-buy-btn${owned ? ' is-owned-btn' : ''}">${btnText}</button>
    `;

    card.addEventListener('click', () => {
      if (activeShopCat === 'wall') {
        previewShopItemId = item.id;
        previewWallHex = item.hex;
        setActiveRoomWallColor(item.hex);
        renderShopPage();
        showBanner(`👀 Đang xem thử tường "${item.name}" (Bấm Mua nếu ưng ý)`);
      } else if (activeShopCat === 'tile') {
        previewShopItemId = item.id;
        previewTileHex = item.hex;
        setActiveRoomTileColor(item.hex);
        renderShopPage();
        showBanner(`👀 Đang xem thử gạch "${item.name}" (Bấm Mua nếu ưng ý)`);
      } else {
        shopDrawerEl.classList.add('is-hidden');
        itemManager.startPlacement(item.id, { isPreview: !owned });
        syncPlacementBar();
        showBanner(
          owned
            ? `Kéo "${item.name}" tới chỗ đặt rồi bấm ✅ Đặt xuống!`
            : `👀 Đang xem thử "${item.name}" — kéo đặt thử, ưng ý bấm Mua & Đặt!`
        );
      }
    });

    const buyBtn = card.querySelector('.item-buy-btn');
    buyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      purchaseAndUseShopItem(item);
    });

    shopContentEl.appendChild(card);
  });

  shopPrevPageBtn.disabled = shopPage === 0;
  shopNextPageBtn.disabled = shopPage >= totalPages - 1;
  shopPageIndicatorEl.textContent = `Trang ${shopPage + 1} / ${totalPages}`;
}

function getAllCatalogItemsWithCategory() {
  const all = [];
  WALL_PALETTE_20.forEach((it) => all.push({ ...it, category: 'wall' }));
  TILE_PALETTE_20.forEach((it) => all.push({ ...it, category: 'tile' }));
  Object.entries(SHOP_CATALOG).forEach(([cat, list]) => {
    list.forEach((it) => all.push({ ...it, category: cat }));
  });
  return all;
}

function renderWardrobeTabs() {
  wardrobeTabsEl.innerHTML = '';
  const cats = [{ id: 'all', label: '📦 Tất cả' }, ...SHOP_CATEGORIES];
  cats.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `tab-btn${cat.id === activeWardrobeCat ? ' is-active' : ''}`;
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      activeWardrobeCat = cat.id;
      wardrobePage = 0;
      renderWardrobeTabs();
      renderWardrobePage();
    });
    wardrobeTabsEl.appendChild(btn);
  });
}

function getOwnedWardrobeItems() {
  const ownedSet = new Set(playerState.room.inventory);
  const allItems = getAllCatalogItemsWithCategory().filter((it) => ownedSet.has(it.id));
  if (activeWardrobeCat === 'all') return allItems;
  return allItems.filter((it) => it.category === activeWardrobeCat);
}

function renderWardrobePage() {
  const items = getOwnedWardrobeItems();
  const totalPages = Math.max(1, Math.ceil(items.length / SHOP_ITEMS_PER_PAGE));
  if (wardrobePage >= totalPages) wardrobePage = totalPages - 1;
  if (wardrobePage < 0) wardrobePage = 0;

  wardrobeContentEl.innerHTML = '';

  if (items.length === 0) {
    wardrobeContentEl.innerHTML =
      '<div style="grid-column:1/-1;text-align:center;font-size:12px;font-weight:700;color:#76648c;padding:18px 8px;">Chưa có món đồ nào trong mục này — hãy ghé Shop để mua nhé!</div>';
    wardrobePrevPageBtn.disabled = true;
    wardrobeNextPageBtn.disabled = true;
    wardrobePageIndicatorEl.textContent = 'Trang 1 / 1';
    return;
  }

  const slice = items.slice(wardrobePage * SHOP_ITEMS_PER_PAGE, (wardrobePage + 1) * SHOP_ITEMS_PER_PAGE);

  slice.forEach((item) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'item-card is-owned';

    const visual = item.hex
      ? `<span class="swatch-color" style="background:${item.hex}"></span>`
      : `<span class="item-icon-badge">🎒</span>`;

    const placedCount = playerState.room.placedItems.filter((p) => p.itemId === item.id).length;
    let statusLabel = 'Lấy ra đặt';
    if (item.category === 'wall') {
      statusLabel = playerState.room.wallColor === item.hex ? '✅ Đang dùng' : 'Áp dụng tường';
    } else if (item.category === 'tile') {
      statusLabel = playerState.room.tileColor === item.hex ? '✅ Đang dùng' : 'Áp dụng gạch';
    } else if (placedCount > 0) {
      statusLabel = `Đang bày: ${placedCount} (Đặt thêm)`;
    }

    card.innerHTML = `
      ${visual}
      <span>${item.name}</span>
      <span class="item-price">${statusLabel}</span>
    `;

    card.addEventListener('click', () => {
      if (item.category === 'wall') {
        playerState.room.wallColor = item.hex;
        setActiveRoomWallColor(item.hex);
        persistState(true);
        renderWardrobePage();
        showBanner(`Đã đổi màu tường từ Tủ đồ: ${item.name}`);
      } else if (item.category === 'tile') {
        playerState.room.tileColor = item.hex;
        setActiveRoomTileColor(item.hex);
        persistState(true);
        renderWardrobePage();
        showBanner(`Đã đổi mẫu gạch từ Tủ đồ: ${item.name}`);
      } else {
        wardrobeDrawerEl.classList.add('is-hidden');
        itemManager.startPlacement(item.id, { isPreview: false });
        syncPlacementBar();
        showBanner(`Kéo "${item.name}" tới chỗ muốn đặt rồi bấm ✅ Đặt xuống!`);
      }
    });

    wardrobeContentEl.appendChild(card);
  });

  wardrobePrevPageBtn.disabled = wardrobePage === 0;
  wardrobeNextPageBtn.disabled = wardrobePage >= totalPages - 1;
  wardrobePageIndicatorEl.textContent = `Trang ${wardrobePage + 1} / ${totalPages}`;
}

function renderTasks() {
  tasksBodyEl.innerHTML = '';

  const inviteBox = document.createElement('div');
  inviteBox.className = 'invite-box';
  inviteBox.innerHTML = `
    <div>
      <strong>Mã mời của bạn: ${playerState.tasks.inviteCode}</strong><br/>
      <span>Đã mời: ${playerState.tasks.invitedFriendsCount} bạn</span>
    </div>
    <button type="button" class="friend-visit-btn" id="btn-sim-invite">+1 Bạn mời</button>
  `;
  tasksBodyEl.appendChild(inviteBox);

  inviteBox.querySelector('#btn-sim-invite').addEventListener('click', () => {
    playerState.tasks.invitedFriendsCount += 1;
    const invTask = playerState.tasks.daily.find((t) => t.id === 'invite_friend');
    if (invTask) invTask.ready = true;
    persistState(true);
    renderTasks();
    showBanner('Đã ghi nhận 1 người bạn dùng mã mời!');
  });

  playerState.tasks.daily.forEach((task) => {
    const canClaim =
      !task.claimed && (task.ready || task.id === 'share_room' || task.id === 'decorate_item');
    const row = document.createElement('div');
    row.className = 'task-card';
    row.innerHTML = `
      <div class="task-info">
        <strong>${task.label}</strong>
        <span>Thưởng: 💎 ${task.rewardDiamonds}</span>
      </div>
      <button type="button" class="task-claim-btn" ${!canClaim ? 'disabled' : ''}>
        ${task.claimed ? 'Đã nhận' : 'Nhận thưởng'}
      </button>
    `;
    row.querySelector('.task-claim-btn').addEventListener('click', () => {
      if (task.claimed) return;
      task.claimed = true;
      playerState.wallet.diamonds += task.rewardDiamonds;
      syncWalletUI(true);
      renderTasks();
      showBanner(`Nhận thành công +${task.rewardDiamonds} Kim cương!`);
    });
    tasksBodyEl.appendChild(row);
  });
}

function renderFriendsList() {
  friendsListEl.innerHTML = '';
  const friendIds = new Set(onlineFriends.map((f) => f.id));

  if (searchFriendResults.length > 0) {
    const searchTitle = document.createElement('div');
    searchTitle.style.cssText = 'font-size:11px;font-weight:800;color:#7c5dfa;margin:4px 0;';
    searchTitle.textContent = '🔎 Kết quả tìm kiếm';
    friendsListEl.appendChild(searchTitle);

    searchFriendResults.forEach((p) => {
      const isFriend = friendIds.has(p.id);
      const isPending = pendingOutgoingIds.has(p.id);
      const row = document.createElement('div');
      row.className = 'friend-card';
      row.innerHTML = `
        <div class="friend-info">
          <strong>${p.charName}</strong>
          <span>${p.username ? `@${p.username}` : 'Người chơi'}</span>
        </div>
        <div style="display:flex;gap:4px;">
          <button type="button" class="friend-visit-btn" data-pm-search="1" style="background:#ede9fe;color:#5b21b6;">Chat riêng</button>
          <button type="button" class="friend-visit-btn" data-add-friend="1" ${isFriend || isPending ? 'disabled' : ''}>
            ${isFriend ? 'Đã là bạn' : isPending ? '⏳ Đã gửi' : '+ Kết bạn'}
          </button>
        </div>
      `;
      row.querySelector('[data-pm-search]')?.addEventListener('click', () =>
        openPrivateChatWith({ userId: p.id, charName: p.charName })
      );
      const addBtn = row.querySelector('[data-add-friend]');
      if (addBtn && !isFriend && !isPending) {
        addBtn.addEventListener('click', () => sendFriendRequest(p.id));
      }
      friendsListEl.appendChild(row);
    });
  }

  if (pendingIncomingRequests.length > 0) {
    const reqTitle = document.createElement('div');
    reqTitle.style.cssText = 'font-size:11px;font-weight:800;color:#d97706;margin:8px 0 4px;';
    reqTitle.textContent = `📩 Lời mời kết bạn chờ xác nhận (${pendingIncomingRequests.length})`;
    friendsListEl.appendChild(reqTitle);

    pendingIncomingRequests.forEach((req) => {
      const row = document.createElement('div');
      row.className = 'friend-card';
      row.innerHTML = `
        <div class="friend-info">
          <strong>${req.charName}</strong>
          <span>Muốn kết bạn với bạn</span>
        </div>
        <div style="display:flex;gap:4px;">
          <button type="button" class="friend-visit-btn" data-accept="1">Đồng ý</button>
          <button type="button" class="friend-visit-btn" data-decline="1" style="background:#fee2e2;color:#b91c1c;">Từ chối</button>
        </div>
      `;
      row.querySelector('[data-accept]')?.addEventListener('click', () =>
        acceptFriendRequest(req.friendshipId, req.charName)
      );
      row.querySelector('[data-decline]')?.addEventListener('click', () =>
        declineFriendRequest(req.friendshipId)
      );
      friendsListEl.appendChild(row);
    });
  }

  const listTitle = document.createElement('div');
  listTitle.style.cssText = 'font-size:11px;font-weight:800;color:#4a3b5c;margin:8px 0 4px;';
  listTitle.textContent = `🏡 Bạn bè (${onlineFriends.length})`;
  friendsListEl.appendChild(listTitle);

  if (onlineFriends.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'font-size:12px;color:#76648c;padding:8px 4px;';
    empty.textContent = 'Chưa có bạn bè — hãy nhập tên nhân vật ở ô trên để tìm và kết bạn!';
    friendsListEl.appendChild(empty);
  } else {
    onlineFriends.forEach((friend) => {
      const card = document.createElement('div');
      card.className = 'friend-card';
      card.innerHTML = `
        <div class="friend-info">
          <strong>${friend.name}</strong>
          <span>${friend.isLocked ? '🔒 Đang khóa cửa' : '🔓 Đang mở cửa'}</span>
        </div>
        <div style="display:flex;gap:4px;">
          <button type="button" class="friend-visit-btn" data-pm="1" style="background:#ede9fe;color:#5b21b6;">Chat riêng</button>
          <button type="button" class="friend-visit-btn" data-visit="1">Ghé thăm</button>
        </div>
      `;
      card.querySelector('[data-pm]')?.addEventListener('click', () =>
        openPrivateChatWith({ userId: friend.ownerId || friend.id, charName: friend.charName })
      );
      card.querySelector('[data-visit]')?.addEventListener('click', () => visitFriendRoom(friend));
      friendsListEl.appendChild(card);
    });
  }

  btnFriendsScroll.classList.toggle('is-hidden', onlineFriends.length <= 5);
}

function renderChat() {
  document.querySelectorAll('[data-chat-tab]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.chatTab === activeChatTab);
  });
  const channelKey = getActiveChatChannel();
  if (!roomMessagesMap[channelKey]) {
    const defaultText =
      activeChatTab === 'private'
        ? privateChatTarget
          ? `Kênh chat riêng với ${privateChatTarget.charName}.`
          : 'Chọn một người bạn hoặc nhấp vào tên nhân vật để chat riêng.'
        : `Kênh chat riêng tại ${visitingFriend ? visitingFriend.name : 'phòng của bạn'}.`;
    roomMessagesMap[channelKey] = [{ sender: 'Hệ thống', text: defaultText }];
  }
  const list = activeChatTab === 'global' ? globalMessages : roomMessagesMap[channelKey];
  chatMessagesEl.innerHTML = '';
  list.forEach((m) => {
    const div = document.createElement('div');
    div.className = `chat-msg${m.isMe ? ' is-me' : ''}`;
    div.innerHTML = `<div class="sender">${m.sender}</div><div>${m.text}</div>`;
    chatMessagesEl.appendChild(div);
  });
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

function renderThemesList() {
  themesListEl.innerHTML = '';
  rooms.forEach((roomObj, idx) => {
    const isUnlocked = playerState.roomLock.unlockedThemes.includes(roomObj.id);
    const isSavedActive = playerState.roomLock.activeThemeId === roomObj.id;
    const isPreviewing = previewThemeId === roomObj.id;
    const priceText = formatPriceLabel({
      currency: roomObj.unlockCurrency,
      price: roomObj.unlockPrice,
    });

    const card = document.createElement('div');
    card.className = 'friend-card';
    card.style.cursor = 'pointer';
    if (isPreviewing) {
      card.style.border = '2px solid #7c5dfa';
      card.style.background = '#f3e8ff';
    }

    let statusLine = '';
    if (isSavedActive) statusLine = '✅ Đang sử dụng';
    else if (isUnlocked) statusLine = '🔓 Đã sở hữu (Đổi miễn phí)';
    else if (isPreviewing) statusLine = `👀 Đang xem thử • Giá: ${priceText}`;
    else statusLine = `👆 Nhấp để xem thử • ${priceText}`;

    card.innerHTML = `
      <div class="friend-info">
        <strong>${roomObj.roomName}</strong>
        <span>${statusLine}</span>
      </div>
      <button type="button" class="friend-visit-btn" ${isSavedActive ? 'disabled style="opacity:0.5;cursor:default;"' : ''}>
        ${isSavedActive ? 'Đang dùng' : isUnlocked ? 'Áp dụng' : 'Mở khóa'}
      </button>
    `;

    card.addEventListener('click', () => {
      previewThemeId = roomObj.id;
      setActiveIndex(idx);
      setActiveRoomWallColor(playerState.room.wallColor);
      setActiveRoomTileColor(playerState.room.tileColor);
      setActiveRoomLocked(playerState.room.isDoorLocked);
      roomNameEl.textContent = roomObj.roomName;
      roomSubtitleEl.textContent = isUnlocked
        ? roomObj.seasonLabel
        : '👀 Đang xem thử (Bấm Mở khóa để sở hữu)';
      renderThemesList();
    });

    card.querySelector('.friend-visit-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      if (isSavedActive) return;

      if (!isUnlocked) {
        const ok = spendCurrency(roomObj.unlockCurrency, roomObj.unlockPrice);
        if (!ok) {
          showBanner('Không đủ tiền tệ để mở khóa giao diện này!', true);
          return;
        }
        playerState.roomLock.unlockedThemes.push(roomObj.id);
        persistState(true);
        showBanner(`Đã mở khóa ${roomObj.roomName}!`);
      } else {
        showBanner(`Đã đổi sang ${roomObj.roomName}!`);
      }

      previewThemeId = roomObj.id;
      setActiveIndex(idx);
      openRoomWithTheme(roomObj);
      renderThemesList();
    });

    themesListEl.appendChild(card);
  });
}

function openRoomWithTheme(themeObj) {
  appStage = 'in_room';
  charCarouselGroup.visible = false;
  friendChibi.setVisible(false);
  visitingFriend = null;
  playerState.roomLock.activeThemeId = themeObj.id;
  if (!playerState.roomLock.isLockedForever) {
    playerState.roomLock.selectedRoomId = themeObj.id;
    playerState.roomLock.isLockedForever = true;
    if (!playerState.roomLock.unlockedThemes.includes(themeObj.id)) {
      playerState.roomLock.unlockedThemes.push(themeObj.id);
    }
  }
  persistState(true);

  enterRoom();
  setActiveRoomWallColor(playerState.room.wallColor);
  setActiveRoomTileColor(playerState.room.tileColor);
  setActiveRoomLocked(playerState.room.isDoorLocked);
  itemManager.syncFromPlacedList(playerState.room.placedItems);
  itemManager.setEditMode(Boolean(activeEditDrawer));

  chibi.setShowcaseMode(false);
  chibi.group.scale.set(1, 1, 1);
  chibi.applyPreset(getCharacterPresetById(playerState.character.presetId));
  chibi.setName(playerState.character.name || 'Bé Chibi');
  chibi.setNameVisible(true);
  chibi.setPosition(0, 0.3, 0);
  chibi.setRotationY(Math.PI * 0.25);
  chibi.setVisible(true);
  sharedDecorGroup.add(chibi.group);
  chibi.setObstacles(itemManager.getFloorObstacles(), ROOM_SIZE);
  chibi.ensureNotStuck();

  syncPlacementBar();

  pageLabelEl.textContent = 'PHÒNG CỦA TÔI';
  roomNameEl.textContent = themeObj.roomName;
  roomSubtitleEl.textContent = `Đã chốt loại phòng • ${themeObj.seasonLabel}`;

  btnCharPrev.classList.add('is-hidden');
  btnCharNext.classList.add('is-hidden');
  charSelectDockEl.classList.add('is-hidden');
  btnPrev.classList.add('is-hidden');
  btnNext.classList.add('is-hidden');
  selectDockEl.classList.add('is-hidden');

  btnOpenThemes.classList.remove('is-hidden');
  btnToggleLock.classList.remove('is-hidden');
  roomDockEl.classList.remove('is-hidden');
  btnOpenShop.classList.remove('is-hidden');
  btnOpenWardrobe.classList.remove('is-hidden');
  btnGoHome.classList.add('is-hidden');
  visitBannerEl.classList.add('is-hidden');

  syncLockButton();
}

async function visitFriendRoom(friend) {
  closeAllDrawers();
  appStage = 'in_room';
  charCarouselGroup.visible = false;

  let latestFriend = { ...friend };
  if (friend.ownerId) {
    try {
      const { data: freshProf } = await supabase
        .from('profiles')
        .select('id, username, character_name, character_data, room_lock, room_data')
        .eq('id', friend.ownerId)
        .maybeSingle();

      if (freshProf) {
        const charName =
          freshProf.character_name ||
          freshProf.character_data?.name ||
          freshProf.username ||
          friend.charName;
        const roomPayload = extractFriendRoomPayload(freshProf, latestFriend);

        latestFriend = {
          ...latestFriend,
          name: `Nhà ${charName}`,
          charName,
          roomIndex: roomPayload.roomIndex,
          isLocked: roomPayload.isLocked,
          wallColor: roomPayload.wallColor,
          tileColor: roomPayload.tileColor,
          placedItems: roomPayload.placedItems,
          characterData: freshProf.character_data || latestFriend.characterData,
        };
      }
    } catch {
      // Dùng dữ liệu đã tải trước đó nếu mạng chậm
    }
  }

  visitingFriend = latestFriend;
  setActiveIndex(latestFriend.roomIndex);
  enterRoom();
  setActiveRoomWallColor(latestFriend.wallColor);
  setActiveRoomTileColor(latestFriend.tileColor);
  setActiveRoomLocked(latestFriend.isLocked);
  itemManager.setEditMode(false);
  itemManager.syncFromPlacedList(latestFriend.placedItems || []);

  const hostPreset = getCharacterPresetById(latestFriend.characterData?.presetId);
  friendChibi.setShowcaseMode(false);
  friendChibi.group.scale.set(1, 1, 1);
  friendChibi.applyPreset(hostPreset);
  friendChibi.setName(latestFriend.charName || 'Chủ nhà');
  friendChibi.setNameVisible(true);
  friendChibi.setPosition(-0.45, -0.35, 0);
  friendChibi.setRotationY(Math.PI * 0.25);
  friendChibi.setVisible(true);
  sharedDecorGroup.add(friendChibi.group);
  friendChibi.setObstacles(itemManager.getFloorObstacles(), ROOM_SIZE);
  friendChibi.ensureNotStuck();

  chibi.setShowcaseMode(false);
  chibi.group.scale.set(1, 1, 1);
  chibi.setNameVisible(true);
  sharedDecorGroup.add(chibi.group);
  chibi.setObstacles(itemManager.getFloorObstacles(), ROOM_SIZE);
  chibi.setVisible(true);
  if (latestFriend.isLocked) {
    chibi.setPosition(ROOM_SIZE / 2 - GRID_CONFIG.cellSize, ROOM_SIZE / 2 + 0.35, -0.14);
  } else {
    chibi.setPosition(ROOM_SIZE / 2 - GRID_CONFIG.cellSize, ROOM_SIZE / 2 - 0.8, 0);
  }

  syncPlacementBar();

  pageLabelEl.textContent = 'THĂM NHÀ BẠN';
  roomNameEl.textContent = latestFriend.name;
  roomSubtitleEl.textContent = latestFriend.isLocked ? '🔒 Cửa đang khép kín' : '🔓 Cửa đang mở đón khách';

  btnOpenThemes.classList.add('is-hidden');
  btnToggleLock.classList.add('is-hidden');
  btnOpenShop.classList.add('is-hidden');
  btnOpenWardrobe.classList.add('is-hidden');
  btnGoHome.classList.remove('is-hidden');

  if (latestFriend.isLocked) {
    visitBannerEl.textContent = '🔒 Bạn bè đang khóa cửa — bạn chỉ có thể đứng chờ ở bậc thang!';
    visitBannerEl.style.background = 'rgba(255, 240, 242, 0.96)';
    visitBannerEl.style.color = '#b91c1c';
    visitBannerEl.classList.remove('is-hidden');
  } else {
    visitBannerEl.classList.add('is-hidden');
  }
}

const walkRaycaster = new THREE.Raycaster();
const walkPointer = new THREE.Vector2();
const walkFloorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let downPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (e.target !== renderer.domElement) return;
  if (appStage !== 'in_room') return;

  const movedDist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (movedDist > 10) return;

  const rect = renderer.domElement.getBoundingClientRect();
  walkPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  walkPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  walkRaycaster.setFromCamera(walkPointer, camera);

  // Nhấp vào tên hoặc nhân vật chủ nhà khi đang thăm nhà bạn để mở Chat riêng
  if (visitingFriend && visitingFriend.ownerId && friendChibi.group.visible) {
    const charHits = walkRaycaster.intersectObjects(friendChibi.group.children, true);
    if (charHits.length > 0) {
      openPrivateChatWith({
        userId: visitingFriend.ownerId,
        charName: visitingFriend.charName || 'Chủ nhà',
      });
      return;
    }
  }

  if (activeEditDrawer || itemManager.isPlacing()) return;

  if (visitingFriend && visitingFriend.isLocked) {
    showBanner('🔒 Nhà bạn đang khóa cửa, không thể đi vào bên trong!', true);
    return;
  }

  const hit = new THREE.Vector3();
  if (walkRaycaster.ray.intersectPlane(walkFloorPlane, hit)) {
    const limit = ROOM_SIZE / 2 - 0.35;
    if (Math.abs(hit.x) <= ROOM_SIZE / 2 + 0.2 && Math.abs(hit.z) <= ROOM_SIZE / 2 + 0.2) {
      const tx = THREE.MathUtils.clamp(hit.x, -limit, limit);
      const tz = THREE.MathUtils.clamp(hit.z, -limit, limit);
      chibi.setObstacles(itemManager.getFloorObstacles(), ROOM_SIZE);
      chibi.moveToWithPath(tx, tz);
    }
  }
});

authTabLoginBtn.addEventListener('click', () => setAuthTab('login'));
authTabRegisterBtn.addEventListener('click', () => setAuthTab('register'));

regPasswordEl.addEventListener('input', () => {
  updatePasswordRuleHints(regPasswordEl.value);
});

document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetInput = document.getElementById(btn.dataset.togglePw);
    if (!targetInput) return;
    targetInput.type = targetInput.type === 'password' ? 'text' : 'password';
  });
});

btnOpenForgotPw?.addEventListener('click', () => {
  if (!forgotPwModalEl) return;
  fpUsernameEl.value = loginUsernameEl?.value.trim() || '';
  fpCharNameEl.value = '';
  fpNewPasswordEl.value = '';
  fpConfirmPasswordEl.value = '';
  setForgotStatus('');
  forgotPwModalEl.classList.remove('is-hidden');
});

btnCloseForgotPw?.addEventListener('click', () => {
  forgotPwModalEl?.classList.add('is-hidden');
});

btnSubmitForgotPw?.addEventListener('click', async () => {
  if (isSubmittingAuth) return;
  const u = fpUsernameEl?.value.trim() || '';
  const c = fpCharNameEl?.value.trim() || '';
  const pw1 = fpNewPasswordEl?.value || '';
  const pw2 = fpConfirmPasswordEl?.value || '';

  if (pw1 !== pw2) {
    setForgotStatus('Mật khẩu mới và mật khẩu nhập lại không khớp!', true);
    return;
  }

  isSubmittingAuth = true;
  setForgotStatus('Đang xác thực tên đăng nhập & tên nhân vật...');
  try {
    const res = await resetPasswordWithIdentity({
      username: u,
      characterName: c,
      newPassword: pw1,
    });
    if (!res.ok) {
      setForgotStatus(res.error, true);
      return;
    }
    setForgotStatus('✅ Đổi mật khẩu thành công! Đang chuyển về đăng nhập...');
    if (loginUsernameEl) loginUsernameEl.value = u;
    if (loginRememberUsernameEl?.checked) {
      localStorage.setItem(REMEMBERED_USERNAME_KEY, u);
    }
    setTimeout(() => {
      forgotPwModalEl?.classList.add('is-hidden');
      setAuthTab('login');
      showBanner('Đã đổi mật khẩu mới — hãy đăng nhập lại bằng mật khẩu vừa tạo!');
    }, 900);
  } finally {
    isSubmittingAuth = false;
  }
});

authLoginFormEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isSubmittingAuth) return;
  isSubmittingAuth = true;
  showAuthError('');

  if (loginRememberUsernameEl) {
    if (loginRememberUsernameEl.checked && loginUsernameEl.value.trim()) {
      localStorage.setItem(REMEMBERED_USERNAME_KEY, loginUsernameEl.value.trim());
    } else {
      localStorage.removeItem(REMEMBERED_USERNAME_KEY);
    }
  }

  try {
    const res = await loginLocalAccount({
      username: loginUsernameEl.value,
      password: loginPasswordEl.value,
    });
    if (!res.ok) {
      showAuthError(res.error);
      return;
    }
    loginPasswordEl.value = '';
    await handleAuthenticatedSession(res.session, false);
  } finally {
    isSubmittingAuth = false;
  }
});

authRegisterFormEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isSubmittingAuth) return;
  isSubmittingAuth = true;
  showAuthError('');
  try {
    const res = await registerLocalAccount({
      username: regUsernameEl.value,
      password: regPasswordEl.value,
      confirmPassword: regConfirmEl.value,
    });
    if (!res.ok) {
      showAuthError(res.error);
      return;
    }
    regUsernameEl.value = '';
    regPasswordEl.value = '';
    regConfirmEl.value = '';
    updatePasswordRuleHints('');
    await handleAuthenticatedSession(res.session, true);
  } finally {
    isSubmittingAuth = false;
  }
});

btnGoogleAuth.addEventListener('click', openGoogleModal);
btnCloseGoogleModal.addEventListener('click', () => {
  googleModalEl.classList.add('is-hidden');
});

googleEmailFormEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isSubmittingAuth) return;
  isSubmittingAuth = true;
  try {
    const res = await loginOrRegisterGoogle({ email: googleEmailInputEl.value });
    if (!res.ok) {
      showAuthError(res.error);
      googleModalEl.classList.add('is-hidden');
      return;
    }
    await handleAuthenticatedSession(res.session, res.isNew);
  } finally {
    isSubmittingAuth = false;
  }
});

btnLogout.addEventListener('click', async () => {
  if (realtimeChannel) {
    supabase.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }
  if (subscribeRealtimeSocial._pollTimer) {
    clearInterval(subscribeRealtimeSocial._pollTimer);
    subscribeRealtimeSocial._pollTimer = null;
  }
  resetLocalChatBuffers();
  await logoutSession();
  currentSession = null;
  resolvedAuthUid = null;
  openAuthScreen();
});

btnCharPrev.addEventListener('click', () => {
  draftPresetIndex -= 1;
  syncCharacterStageUI();
});

btnCharNext.addEventListener('click', () => {
  draftPresetIndex += 1;
  syncCharacterStageUI();
});

btnGenderMale.addEventListener('click', () => {
  draftGender = 'male';
  draftPresetIndex = 0;
  applyCarouselGenderPresets(true);
  syncCharacterStageUI();
});

btnGenderFemale.addEventListener('click', () => {
  draftGender = 'female';
  draftPresetIndex = 0;
  applyCarouselGenderPresets(true);
  syncCharacterStageUI();
});

charNameInputEl.addEventListener('input', () => {
  draftCharName = charNameInputEl.value.slice(0, 12);
  charNameInputEl.value = draftCharName;
  charNameCountEl.textContent = `${draftCharName.length}/12`;
  charCarouselPool.forEach((c) => c.setName(draftCharName || 'Bé Chibi'));
});

btnRandomName.addEventListener('click', () => {
  const pool = RANDOM_NAMES[draftGender] || RANDOM_NAMES.female;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  draftCharName = pick.slice(0, 12);
  charNameInputEl.value = draftCharName;
  charNameCountEl.textContent = `${draftCharName.length}/12`;
  charCarouselPool.forEach((c) => c.setName(draftCharName));
});

btnConfirmCharacter.addEventListener('click', async () => {
  const finalName = draftCharName.trim();
  if (!finalName) {
    showBanner('Vui lòng đặt tên nhân vật (1 - 12 ký tự) trước khi chọn phòng!', true);
    charNameInputEl.focus();
    return;
  }

  const taken = await isCharacterNameTaken(finalName, getMyAuthUid());
  if (taken) {
    showBanner(`Tên nhân vật "${finalName}" đã có người sử dụng, vui lòng chọn tên khác!`, true);
    charNameInputEl.focus();
    return;
  }

  const list = CHIBI_CHARACTER_PRESETS[draftGender] || CHIBI_CHARACTER_PRESETS.female;
  const chosenPreset = list[draftPresetIndex] || list[0];

  playerState.character = {
    isCreated: true,
    gender: draftGender,
    presetId: chosenPreset.id,
    name: finalName,
  };
  persistState(true);

  openRoomSelectionStep();
});

btnPrev.addEventListener('click', () => {
  prevRoom();
  syncSelectUI();
});
btnNext.addEventListener('click', () => {
  nextRoom();
  syncSelectUI();
});

btnBackToChar.addEventListener('click', () => {
  openCharacterCreationStep();
});

btnEnterRoom.addEventListener('click', () => {
  const chosenRoom = rooms[getActiveIndex()] || rooms[0];
  openRoomWithTheme(chosenRoom);
  showBanner(`Chào mừng ${playerState.character.name} đến với ${chosenRoom.roomName}!`);
});

btnItemRotate.addEventListener('click', () => itemManager.rotateActive());
btnItemConfirm.addEventListener('click', () => {
  if (itemManager.isPreviewPlacement()) {
    const def = itemManager.getActivePlacementDef();
    if (!def) return;
    if (!playerState.room.inventory.includes(def.id)) {
      const ok = spendCurrency(def.currency, def.price);
      if (!ok) {
        showBanner('Không đủ tiền tệ để mua món này!', true);
        return;
      }
      playerState.room.inventory.push(def.id);
      persistState(true);
    }
    const placed = itemManager.confirmPlacement();
    if (placed) showBanner(`Đã mua và đặt "${def.name}" vào phòng!`);
    restoreActiveEditDrawer();
    return;
  }

  const placed = itemManager.confirmPlacement();
  if (placed) showBanner('Đã đặt vật dụng vào phòng!');
  restoreActiveEditDrawer();
});
btnItemDelete.addEventListener('click', () => {
  if (itemManager.removeSelectedPlaced()) {
    showBanner('Đã cất vật dụng vào Tủ đồ!');
  }
  syncPlacementBar();
});
btnItemCancel.addEventListener('click', () => {
  itemManager.cancelPlacement();
  restoreActiveEditDrawer();
});

btnToggleLock.addEventListener('click', () => {
  playerState.room.isDoorLocked = !playerState.room.isDoorLocked;
  setActiveRoomLocked(playerState.room.isDoorLocked);
  persistState(true);
  syncLockButton();
});

btnOpenShop.addEventListener('click', async () => {
  const opening = shopDrawerEl.classList.contains('is-hidden');
  closeAllDrawers();
  if (opening) {
    activeEditDrawer = 'shop';
    itemManager.setEditMode(true);
    renderShopTabs();
    renderDecorSubbar();
    renderShopPage();
    shopDrawerEl.classList.remove('is-hidden');
    syncPlacementBar();

    await fetchRemoteShopCatalog();
    if (!shopDrawerEl.classList.contains('is-hidden')) {
      renderShopPage();
    }
  }
});

btnOpenWardrobe.addEventListener('click', () => {
  const opening = wardrobeDrawerEl.classList.contains('is-hidden');
  closeAllDrawers();
  if (opening) {
    activeEditDrawer = 'wardrobe';
    itemManager.setEditMode(true);
    renderWardrobeTabs();
    renderWardrobePage();
    wardrobeDrawerEl.classList.remove('is-hidden');
    syncPlacementBar();
  }
});

btnFriendSearch?.addEventListener('click', () => searchPlayersToAdd(friendSearchInputEl?.value || ''));
friendSearchInputEl?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    searchPlayersToAdd(friendSearchInputEl.value);
  }
});

btnOpenFriends.addEventListener('click', async () => {
  const opening = friendsDrawerEl.classList.contains('is-hidden');
  closeAllDrawers();
  if (opening) {
    resetFriendSearchState();
    await loadFriendsDataFromCloud();
    renderFriendsList();
    friendsDrawerEl.classList.remove('is-hidden');
  }
});

btnOpenTasks.addEventListener('click', () => {
  const opening = tasksDrawerEl.classList.contains('is-hidden');
  closeAllDrawers();
  if (opening) {
    renderTasks();
    tasksDrawerEl.classList.remove('is-hidden');
  }
});

btnOpenChat.addEventListener('click', async () => {
  const opening = chatDrawerEl.classList.contains('is-hidden');
  closeAllDrawers();
  if (opening) {
    await loadChatHistoryFromCloud(getActiveChatChannel());
    renderChat();
    chatDrawerEl.classList.remove('is-hidden');
  }
});

btnGoHome.addEventListener('click', () => {
  const homeIdx = rooms.findIndex((r) => r.id === playerState.roomLock.activeThemeId);
  if (homeIdx >= 0) setActiveIndex(homeIdx);
  openRoomWithTheme(rooms[getActiveIndex()] || rooms[0]);
});

btnFriendsScroll.addEventListener('click', () => {
  friendsListEl.scrollBy({ top: 180, behavior: 'smooth' });
});

shopPrevPageBtn.addEventListener('click', () => {
  shopPage -= 1;
  renderShopPage();
});
shopNextPageBtn.addEventListener('click', () => {
  shopPage += 1;
  renderShopPage();
});

wardrobePrevPageBtn.addEventListener('click', () => {
  wardrobePage -= 1;
  renderWardrobePage();
});
wardrobeNextPageBtn.addEventListener('click', () => {
  wardrobePage += 1;
  renderWardrobePage();
});

document.querySelectorAll('[data-chat-tab]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    activeChatTab = btn.dataset.chatTab;
    if (activeChatTab === 'private' && !privateChatTarget && visitingFriend?.ownerId) {
      privateChatTarget = {
        userId: visitingFriend.ownerId,
        charName: visitingFriend.charName || 'Chủ nhà',
      };
    }
    await loadChatHistoryFromCloud(getActiveChatChannel());
    renderChat();
  });
});

chatFormEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = chatInputEl.value.trim();
  if (!text) return;
  const myUid = getMyAuthUid();
  const senderName = playerState.character.name || 'Bạn';
  const channelKey = getActiveChatChannel();
  chatInputEl.value = '';

  if (myUid) {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        sender_id: myUid,
        sender_name: senderName,
        channel: channelKey,
        content: text,
      })
      .select('id, sender_name, content')
      .single();

    if (!error && data) {
      const msg = { id: data.id, sender: data.sender_name, text: data.content, isMe: true };
      const targetArr =
        activeChatTab === 'global'
          ? globalMessages
          : (roomMessagesMap[channelKey] = roomMessagesMap[channelKey] || []);
      if (!targetArr.some((m) => m.id === msg.id)) {
        targetArr.push(msg);
      }
      renderChat();
      return;
    }
  }

  const fallbackMsg = { sender: senderName, text, isMe: true };
  if (activeChatTab === 'global') globalMessages.push(fallbackMsg);
  else {
    if (!roomMessagesMap[channelKey]) roomMessagesMap[channelKey] = [];
    roomMessagesMap[channelKey].push(fallbackMsg);
  }
  renderChat();
});

document.querySelectorAll('[data-close-drawer]').forEach((btn) => {
  btn.addEventListener('click', closeAllDrawers);
});

btnOpenThemes.addEventListener('click', () => {
  const opening = themesDrawerEl.classList.contains('is-hidden');
  closeAllDrawers();
  if (opening) {
    previewThemeId = playerState.roomLock.activeThemeId;
    renderThemesList();
    themesDrawerEl.classList.remove('is-hidden');
  }
});

btnResetAccount.addEventListener('click', async () => {
  if (!currentSession) return;
  const uid = getMyAuthUid() || currentSession.accountId;
  resetPlayerState(uid);
  await handleAuthenticatedSession(currentSession, false);
});

onRemoteShopUpdated(() => {
  if (!shopDrawerEl.classList.contains('is-hidden')) {
    renderShopPage();
  }
  if (!wardrobeDrawerEl.classList.contains('is-hidden')) {
    renderWardrobePage();
  }
});

fetchRemoteShopCatalog().catch(() => {});

const existingSession = getCurrentSession();
if (existingSession) {
  handleAuthenticatedSession(existingSession, false);
} else {
  openAuthScreen();
}

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();
  updateScene(elapsed);
  updateCharCarousel(dt, elapsed);
  chibi.update(dt, elapsed);
  friendChibi.update(dt, elapsed);
  controls.update();
  renderer.render(scene, camera);
}

animate();
