import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  demoUser,
  events as seedEvents,
  notices as seedNotices,
  surveys as seedSurveys,
  calendarItems as seedCalendarItems,
  spending as seedSpending,
  adminMembers as seedMembers,
} from '../data/demoData'
import { getJson } from '../api/http'
import { authApi } from '../api/authApi'
import { userApi } from '../api/userApi'
import { activityApi } from '../api/activityApi'
import { notificationApi } from '../api/notificationApi'
import { adminServerApi } from '../api/adminServerApi'
import { chatApi, mapServerConversation } from '../api/chatApi'
import { chatbotApi } from '../api/chatbotApi'
import { surveyApi } from '../api/surveyApi'
import { openNotificationStream } from '../api/notificationStream'
import { openPublicSyncStream } from '../api/publicSync'
import { openAdminSyncStream } from '../api/adminSync'
import { loadBotHistory, saveBotHistory } from '../utils/botHistory'
import { normalizeEvent } from '../utils/eventViewModel'
import { answerChatbot, CHATBOT_WELCOME } from '../utils/chatbotEngine'

const STORAGE_KEY = 'damoim.ui-state.v6'
const LEGACY_STORAGE_KEY = 'damoim.ui-state.v5'
const AppStateContext = createContext(null)
const nextId = () => Date.now() + Math.floor(Math.random() * 10000)
const nowLabel = () =>
  new Date().toLocaleString('ko-KR', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
const clone = (v) => JSON.parse(JSON.stringify(v))

const freshBotState = () => {
  const id = `bot-${nextId()}`
  return {
    activeBotConversationId: id,
    conversations: [
      {
        id,
        type: 'BOT',
        title: 'AI 챗봇 상담',
        updatedAt: nowLabel(),
        preview: '새 상담',
        messages: [
          {
            id: nextId(),
            role: 'assistant',
            topic: 'welcome',
            title: '무엇을 도와드릴까요?',
            text: CHATBOT_WELCOME,
            createdAt: nowLabel(),
          },
        ],
      },
    ],
  }
}
const initialBotState = freshBotState()
const initialState = {
  session: { loggedIn: false, user: clone(demoUser) },
  authLoading: true,
  serverError: '',
  events: clone(seedEvents),
  adminEvents: clone(seedEvents),
  notices: clone(seedNotices),
  surveys: clone(seedSurveys),
  calendarItems: clone(seedCalendarItems),
  spending: clone(seedSpending),
  adminMembers: clone(seedMembers),
  inquiries: [],
  favoriteIds: [],
  applications: [],
  cancellations: [],
  adminParticipations: [],
  adminCancellations: [],
  notifications: [],
  adminNotifications: [],
  conversations: initialBotState.conversations,
  activeBotConversationId: initialBotState.activeBotConversationId,
  metrics: {
    totalApplicants: 0,
    paidCount: 0,
    unpaidCount: 0,
    weeklyApplicants: 0,
    weeklyPaid: 0,
    weeklyInquiries: 0,
    monthlyRevenue: 0,
  },
  feeTrend: [],
  operationRecommendations: [],
  adminProfile: { name: '관리자', email: 'admin@seoultech.ac.kr', notificationMode: 'ALL' },
  auditLog: [
    {
      id: 'log-1',
      time: '오늘',
      actor: 'SYSTEM',
      action: '서버 연동 1단계가 활성화되었습니다.',
      to: '/admin',
    },
  ],
}
function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY)
    const saved = raw ? JSON.parse(raw) : {}
    localStorage.removeItem(LEGACY_STORAGE_KEY)
    return {
      ...initialState,
      ...freshBotState(),
      adminProfile: saved.adminProfile ?? initialState.adminProfile,
      auditLog: saved.auditLog ?? initialState.auditLog,
    }
  } catch {
    return { ...initialState, ...freshBotState() }
  }
}
function displayTime(iso) {
  if (!iso) return '방금 전'
  const d = new Date(iso)
  return d.toLocaleString('ko-KR', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
function mapNotification(n) {
  return { ...n, time: displayTime(n.createdAt), server: true }
}
function mapAdminNotification(n) {
  return { ...n, time: displayTime(n.createdAt), server: true }
}
function mapParticipation(p) {
  return {
    id: p.id,
    eventId: p.eventId,
    title: p.title,
    status: p.status,
    appliedAt: p.appliedAt,
    cancelledAt: p.cancelledAt,
    amount: p.amount,
    refundAmount: p.refundAmount ?? 0,
    imageUrl: p.imageUrl,
    waitingPosition: p.waitingPosition,
    paymentDeadline: p.paymentDeadline,
    reapplyAllowed: Boolean(p.reapplyAllowed),
  }
}
export function AppStateProvider({ children }) {
  const [state, setState] = useState(loadInitial)
  const timers = useRef([])
  const stateRef = useRef(state)
  const publicSyncTimer = useRef(null)
  const publicSyncDomains = useRef(new Set())
  const adminSyncTimer = useRef(null)
  const update = (fn) => setState((prev) => fn(prev))
  useEffect(() => {
    const expired = () => {
      const bot = freshBotState()
      update((prev) => ({
        ...prev,
        ...bot,
        session: { loggedIn: false, user: clone(demoUser) },
        applications: [],
        cancellations: [],
        favoriteIds: [],
        notifications: [],
        authLoading: false,
      }))
    }
    window.addEventListener('damoim:session-expired', expired)
    return () => window.removeEventListener('damoim:session-expired', expired)
  }, [])
  useEffect(() => {
    stateRef.current = state
  }, [state])
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ adminProfile: state.adminProfile, auditLog: state.auditLog }),
    )
  }, [state.adminProfile, state.auditLog])
  useEffect(() => {
    if (
      !state.session.loggedIn ||
      state.session.user?.role !== 'STUDENT' ||
      state.session.user?.id == null
    )
      return
    saveBotHistory(state.session.user.id, state.conversations, state.activeBotConversationId)
  }, [
    state.session.loggedIn,
    state.session.user?.id,
    state.session.user?.role,
    state.conversations,
    state.activeBotConversationId,
  ])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    if (!state.session.loggedIn) return
    const admin = state.session.user?.role === 'ADMIN'
    const receive = (n) => {
      update((prev) =>
        admin
          ? {
              ...prev,
              adminNotifications: [
                mapAdminNotification(n),
                ...prev.adminNotifications.filter((x) => x.id !== n.id),
              ],
            }
          : {
              ...prev,
              notifications: [
                mapNotification(n),
                ...prev.notifications.filter((x) => x.id !== n.id),
              ],
            },
      )
      if (!admin && n.type === 'FEE')
        userApi
          .me()
          .then((user) => update((prev) => ({ ...prev, session: { loggedIn: true, user } })))
          .catch(() => {})
    }
    const closeStream = openNotificationStream(receive, () => {})
    const refresh = () =>
      notificationApi
        .all()
        .then((items) =>
          update((prev) =>
            admin
              ? { ...prev, adminNotifications: items.map(mapAdminNotification) }
              : { ...prev, notifications: items.map(mapNotification) },
          ),
        )
        .catch(() => {})
    const poll = setInterval(refresh, 10000)
    const onFocus = () => refresh()
    window.addEventListener('focus', onFocus)
    return () => {
      closeStream?.()
      clearInterval(poll)
      window.removeEventListener('focus', onFocus)
    }
  }, [state.session.loggedIn, state.session.user?.id, state.session.user?.role])
  const mergeEvents = (server) =>
    server.map((e) =>
      normalizeEvent(
        e,
        seedEvents.find((x) => x.title === e.title),
      ),
    )
  const isPublicEvent = (e) =>
    e?.status === 'SCHEDULED' || e?.status === 'OPEN' || e?.status === 'ALWAYS'
  const sameMonth = (value, year, month) => {
    if (!value) return false
    const d = new Date(value)
    return d.getFullYear() === year && d.getMonth() + 1 === month
  }
  const toServerDate = (value) => {
    if (!value) return null
    const d = new Date(value)
    if (Number.isNaN(d.getTime()))
      return String(value).length === 16 ? `${value}:00` : String(value)
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  }
  const loadCalendarMonth = async (year, month) => {
    const items = await getJson(`/calendar?year=${year}&month=${month}`)
    update((prev) => ({
      ...prev,
      calendarItems: [
        ...prev.calendarItems.filter((i) => !sameMonth(i.startsAt, year, month)),
        ...items,
      ],
    }))
    return items
  }
  const loadPublic = async () => {
    try {
      const now = new Date()
      const [events, notices, surveys, spending, calendar] = await Promise.all([
        getJson('/events'),
        getJson('/notices'),
        getJson('/surveys'),
        getJson('/spending'),
        getJson(`/calendar?year=${now.getFullYear()}&month=${now.getMonth() + 1}`),
      ])
      update((prev) => ({
        ...prev,
        events: mergeEvents(events),
        notices: notices.map((n) => ({ ...seedNotices.find((x) => x.title === n.title), ...n })),
        surveys,
        spending,
        calendarItems: [
          ...prev.calendarItems.filter(
            (i) => !sameMonth(i.startsAt, now.getFullYear(), now.getMonth() + 1),
          ),
          ...calendar,
        ],
        serverError: '',
      }))
    } catch (e) {
      update((prev) => ({ ...prev, serverError: e.message }))
    }
  }
  const refreshPublicDomains = async (domains) => {
    const wanted = new Set(domains)
    const tasks = []
    if (wanted.has('EVENT'))
      tasks.push(
        getJson('/events').then((events) =>
          update((prev) => ({ ...prev, events: mergeEvents(events) })),
        ),
      )
    if (wanted.has('NOTICE'))
      tasks.push(
        getJson('/notices').then((notices) =>
          update((prev) => ({
            ...prev,
            notices: notices.map((n) => ({
              ...seedNotices.find((x) => x.title === n.title),
              ...n,
            })),
          })),
        ),
      )
    if (wanted.has('SURVEY'))
      tasks.push(getJson('/surveys').then((surveys) => update((prev) => ({ ...prev, surveys }))))
    if (wanted.has('SPENDING'))
      tasks.push(getJson('/spending').then((spending) => update((prev) => ({ ...prev, spending }))))
    if (wanted.has('CALENDAR')) {
      const keys = new Set()
      const now = new Date()
      keys.add(`${now.getFullYear()}-${now.getMonth() + 1}`)
      for (const item of stateRef.current.calendarItems || []) {
        const d = new Date(item.startsAt)
        if (!Number.isNaN(d.getTime())) keys.add(`${d.getFullYear()}-${d.getMonth() + 1}`)
      }
      tasks.push(
        ...[...keys].map((key) => {
          const [y, m] = key.split('-').map(Number)
          return loadCalendarMonth(y, m)
        }),
      )
    }
    try {
      await Promise.all(tasks)
      update((prev) => ({ ...prev, serverError: '' }))
    } catch (e) {
      update((prev) => ({ ...prev, serverError: e.message }))
    }
  }
  const queuePublicSync = (domain) => {
    publicSyncDomains.current.add(domain)
    if (publicSyncTimer.current) clearTimeout(publicSyncTimer.current)
    publicSyncTimer.current = setTimeout(() => {
      const domains = [...publicSyncDomains.current]
      publicSyncDomains.current.clear()
      refreshPublicDomains(domains)
    }, 120)
  }

  const hydratePrivate = async (userOverride = null) => {
    try {
      const user = userOverride ?? (await userApi.me())
      const [parts, favs, notes, humanChats] = await Promise.all([
        activityApi.participations(),
        activityApi.favorites(),
        notificationApi.all(),
        user.role === 'STUDENT' ? chatApi.mine() : Promise.resolve([]),
      ])
      const apps = parts
        .filter((p) => ['APPLIED', 'PAYMENT_REQUIRED', 'PAID', 'WAITING'].includes(p.status))
        .map(mapParticipation)
      const cancels = parts
        .filter((p) => p.status === 'CANCELLED' || p.status === 'REFUNDED')
        .map(mapParticipation)
      const bot =
        user.role === 'STUDENT' ? (loadBotHistory(user.id) ?? freshBotState()) : freshBotState()
      update((prev) => ({
        ...prev,
        session: { loggedIn: true, user },
        applications: apps,
        cancellations: cancels,
        favoriteIds: favs.map((f) => f.eventId),
        notifications: notes.map(mapNotification),
        adminNotifications:
          user.role === 'ADMIN' ? notes.map(mapAdminNotification) : prev.adminNotifications,
        conversations: [...bot.conversations, ...humanChats.map(mapServerConversation)],
        activeBotConversationId: bot.activeBotConversationId,
        authLoading: false,
        serverError: '',
      }))
      if (user.role === 'ADMIN') await hydrateAdmin()
      return user
    } catch (e) {
      authApi.clear()
      const bot = freshBotState()
      update((prev) => ({
        ...prev,
        ...bot,
        session: { loggedIn: false, user: clone(demoUser) },
        applications: [],
        cancellations: [],
        favoriteIds: [],
        notifications: [],
        authLoading: false,
        serverError: e.message,
      }))
      throw e
    }
  }
  const hydrateAdmin = async () => {
    try {
      const [dash, members, humanChats, adminParticipations, adminCancellations, adminEvents] =
        await Promise.all([
          adminServerApi.dashboard(),
          adminServerApi.feePayers(),
          chatApi.adminAll(),
          adminServerApi.participations(),
          adminServerApi.cancellations(),
          adminServerApi.events(),
        ])
      update((prev) => ({
        ...prev,
        metrics: {
          totalApplicants: dash.totalApplicants,
          paidCount: dash.paidCount,
          unpaidCount: dash.unpaidCount,
          weeklyApplicants: dash.weeklyApplicants,
          weeklyPaid: dash.weeklyPaid,
          weeklyInquiries: dash.weeklyInquiries,
          monthlyRevenue: dash.monthlyRevenue,
        },
        feeTrend: dash.feeTrend ?? [],
        operationRecommendations: dash.recommendations ?? [],
        adminMembers: members,
        adminParticipations,
        adminCancellations,
        adminEvents: mergeEvents(adminEvents),
        conversations: [
          ...prev.conversations.filter((c) => c.type === 'BOT'),
          ...humanChats.map(mapServerConversation),
        ],
      }))
    } catch (e) {
      update((prev) => ({ ...prev, serverError: e.message }))
    }
  }
  useEffect(() => {
    ;(async () => {
      await loadPublic()
      if (authApi.hasToken()) {
        try {
          await hydratePrivate()
        } catch {}
      } else update((prev) => ({ ...prev, authLoading: false }))
    })()
  }, [])
  useEffect(
    () =>
      openPublicSyncStream(
        (change) => queuePublicSync(change.domain),
        () => {},
      ),
    [],
  )
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') {
        loadPublic()
        if (stateRef.current.session.loggedIn && stateRef.current.session.user?.role === 'ADMIN')
          hydrateAdmin().catch(() => {})
      }
    }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  useEffect(() => {
    if (!state.session.loggedIn || state.session.user?.role !== 'ADMIN') return
    const closeStream = openAdminSyncStream(
      (change) => {
        if (change.domain === 'PARTICIPATION') {
          const paid = change.action === 'PAID' || change.action === 'PAYMENT_DONE'
          const title = paid
            ? '이벤트 결제가 완료되었습니다.'
            : change.action === 'WAITING'
              ? '새 대기 신청이 접수되었습니다.'
              : change.action === 'CANCELLED'
                ? '이벤트 신청 취소가 접수되었습니다.'
                : change.action === 'PAYMENT_REQUIRED' || change.action === 'PROMOTED'
                  ? '대기자가 자동 승급되었습니다.'
                  : '새 이벤트 신청이 접수되었습니다.'
          update((prev) => ({
            ...prev,
            adminNotifications: [
              {
                id: `ad-sync-${nextId()}`,
                title,
                body: `이벤트 ${change.entityId ? `#${change.entityId} ` : ''}신청 상태가 변경되었습니다.`,
                time: '방금 전',
                to: change.entityId ? `/admin/events/${change.entityId}` : '/admin/events',
                read: false,
              },
              ...prev.adminNotifications,
            ],
          }))
        }
        if (change.domain === 'SURVEY' && change.action === 'RESPONSE_ADDED')
          update((prev) => ({
            ...prev,
            adminNotifications: [
              {
                id: `ad-sync-${nextId()}`,
                title: '새 설문 응답이 도착했습니다.',
                body: `설문 #${change.entityId} 응답 결과가 갱신되었습니다.`,
                time: '방금 전',
                to: `/admin/surveys/${change.entityId}/results`,
                read: false,
              },
              ...prev.adminNotifications,
            ],
          }))
        if (change.domain === 'FEE')
          update((prev) => ({
            ...prev,
            adminNotifications: [
              {
                id: `ad-sync-${nextId()}`,
                title: '회비 명단이 갱신되었습니다.',
                body: '납부/인증 상태와 대시보드 통계를 다시 불러왔습니다.',
                time: '방금 전',
                to: '/admin/members',
                read: false,
              },
              ...prev.adminNotifications,
            ],
          }))
        if (adminSyncTimer.current) clearTimeout(adminSyncTimer.current)
        adminSyncTimer.current = setTimeout(() => hydrateAdmin().catch(() => {}), 150)
      },
      () => {},
    )
    // SSE가 프록시나 절전 모드로 잠시 끊겨도 관리자 화면은 자동으로 최신 DB 상태를 회복한다.
    const poll = setInterval(() => hydrateAdmin().catch(() => {}), 10000)
    return () => {
      closeStream?.()
      clearInterval(poll)
    }
  }, [state.session.loggedIn, state.session.user?.id, state.session.user?.role])
  useEffect(
    () => () => {
      if (publicSyncTimer.current) clearTimeout(publicSyncTimer.current)
      if (adminSyncTimer.current) clearTimeout(adminSyncTimer.current)
    },
    [],
  )

  const login = async (credentials) => {
    const result = await authApi.login(credentials)
    await hydratePrivate(result.user)
    return result.user
  }
  const signup = async (data) => {
    const result = await authApi.signupAndLogin(data)
    await hydratePrivate(result.user)
    return result.user
  }
  const sendEmailCode = (email) => authApi.sendCode(email)
  const verifyEmailCode = (email, code) => authApi.verifyCode(email, code)
  const logout = async () => {
    await authApi.logout()
    const bot = freshBotState()
    update((prev) => ({
      ...prev,
      ...bot,
      session: { loggedIn: false, user: clone(demoUser) },
      applications: [],
      cancellations: [],
      favoriteIds: [],
      notifications: [],
    }))
  }
  const refreshMe = async () => hydratePrivate()

  const toggleFavorite = async (eventId) => {
    if (!state.session.loggedIn) throw new Error('로그인이 필요합니다.')
    const result = await activityApi.toggleFavorite(Number(eventId))
    update((prev) => ({
      ...prev,
      favoriteIds: result.favorite
        ? [...new Set([...prev.favoriteIds, Number(eventId)])]
        : prev.favoriteIds.filter((id) => id !== Number(eventId)),
    }))
    return result.favorite
  }
  const applyEvent = async (event, amount = 0) => {
    if (!state.session.loggedIn) throw new Error('로그인이 필요합니다.')
    const p = mapParticipation(await activityApi.apply(event.id, amount))
    update((prev) => ({
      ...prev,
      applications: [p, ...prev.applications.filter((x) => x.eventId !== event.id)],
      cancellations: prev.cancellations.filter((x) => x.eventId !== event.id),
      events: prev.events.map((e) =>
        e.id === event.id && p.status !== 'WAITING'
          ? { ...e, appliedCount: (e.appliedCount ?? 0) + 1 }
          : e,
      ),
    }))
    try {
      const notes = await notificationApi.all()
      update((prev) => ({ ...prev, notifications: notes.map(mapNotification) }))
    } catch {
      /* Application is already saved; notification refresh must not turn it into a failure. */
    }
    return p
  }
  const cancelEvent = async (eventId, refundAmount = 0) => {
    const previous = state.applications.find((x) => x.eventId === Number(eventId))
    const p = mapParticipation(await activityApi.cancel(Number(eventId), refundAmount))
    update((prev) => ({
      ...prev,
      applications: prev.applications.filter((x) => x.eventId !== Number(eventId)),
      cancellations: [p, ...prev.cancellations.filter((x) => x.eventId !== Number(eventId))],
      events: prev.events.map((e) =>
        e.id === Number(eventId) && previous?.status !== 'WAITING'
          ? { ...e, appliedCount: Math.max(0, (e.appliedCount ?? 0) - 1) }
          : e,
      ),
    }))
    const notes = await notificationApi.all()
    update((prev) => ({ ...prev, notifications: notes.map(mapNotification) }))
    return p
  }
  const markNotificationRead = async (id) => {
    const n = state.notifications.find((x) => x.id === id)
    if (n?.server)
      try {
        await notificationApi.read(id)
      } catch {}
    update((prev) => ({
      ...prev,
      notifications: prev.notifications.map((x) => (x.id === id ? { ...x, read: true } : x)),
    }))
  }
  const markAllNotificationsRead = async () => {
    if (state.session.loggedIn)
      try {
        await notificationApi.readAll()
      } catch {}
    update((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }))
  }
  const sendPromotionPreview = async () => {
    const n = mapNotification(await notificationApi.promotionPreview())
    update((prev) => ({
      ...prev,
      notifications: [n, ...prev.notifications.filter((x) => x.id !== n.id)],
    }))
    return n
  }
  const updateProfile = async (data) => {
    const user = await userApi.updateProfile({
      ...data,
      grade: data.grade ?? state.session.user.grade ?? '',
    })
    update((prev) => ({ ...prev, session: { loggedIn: true, user } }))
    return user
  }

  const uploadFeeMembers = async (file) => {
    const result = await adminServerApi.uploadFeeCsv(file)
    await refreshMe().catch(() => {})
    await hydrateAdmin()
    return result
  }
  const updateMember = async (id, data) => {
    const current = state.adminMembers.find((m) => m.id === Number(id))
    const saved = await adminServerApi.updateFeePayer(id, {
      paid: data.paid ?? current.paid,
      verified: data.verified ?? current.verified,
    })
    update((prev) => ({
      ...prev,
      adminMembers: prev.adminMembers.map((m) => (m.id === saved.id ? saved : m)),
    }))
    await hydrateAdmin()
    return saved
  }
  const allowParticipationReapply = async (id) => {
    const saved = await adminServerApi.allowReapply(id)
    update((prev) => ({
      ...prev,
      adminCancellations: prev.adminCancellations.map((x) => (x.id === saved.id ? saved : x)),
      adminParticipations: prev.adminParticipations.map((x) => (x.id === saved.id ? saved : x)),
      auditLog: log(prev, `${saved.userName}님의 ${saved.eventTitle} 재신청을 허용했습니다.`),
    }))
    return saved
  }

  const log = (prev, action, to = '/admin') =>
    [
      { id: `log-${nextId()}`, time: nowLabel(), actor: '관리자', action, to },
      ...prev.auditLog,
    ].slice(0, 80)
  const localNotify = (prev, n) => [
    { id: `local-${nextId()}`, time: '방금 전', read: false, server: false, ...n },
    ...prev.notifications,
  ]
  const adminNotify = (prev, n) => [
    { id: `ad-${nextId()}`, time: '방금 전', read: false, ...n },
    ...prev.adminNotifications,
  ]
  const sendPromotionRecommendation = async (type, targetId) => {
    const saved = await adminServerApi.sendPromotion(type, targetId)
    update((prev) => ({
      ...prev,
      operationRecommendations: prev.operationRecommendations.map((x) =>
        x.key === saved.key ? saved : x,
      ),
      auditLog: log(
        prev,
        `${saved.title} 대상 홍보 알림을 ${saved.recipientCount}명에게 발송했습니다.`,
      ),
    }))
    await hydrateAdmin().catch(() => {})
    return saved
  }
  const markAdminNotificationRead = async (id) => {
    const n = state.adminNotifications.find((x) => x.id === id)
    if (n?.server)
      try {
        await notificationApi.read(id)
      } catch {}
    update((prev) => ({
      ...prev,
      adminNotifications: prev.adminNotifications.map((x) =>
        x.id === id ? { ...x, read: true } : x,
      ),
    }))
  }
  const markAllAdminNotificationsRead = async () => {
    try {
      await notificationApi.readAll()
    } catch {}
    update((prev) => ({
      ...prev,
      adminNotifications: prev.adminNotifications.map((n) => ({ ...n, read: true })),
    }))
  }

  // 서버 연동 2단계: 관리자 CRUD는 Spring Boot/MySQL을 단일 기준 데이터로 사용한다.
  const eventPayload = (data) => ({
    title: data.title,
    summary: data.summary || data.description || data.title,
    location: data.location || '',
    startAt: toServerDate(data.startAt),
    endAt: toServerDate(data.endAt),
    applyStartAt: toServerDate(data.applyStartAt),
    applyEndAt: toServerDate(data.applyEndAt),
    paidPrice: Number(data.paidPrice || 0),
    unpaidPrice: Number(data.unpaidPrice || 0),
    capacity: data.capacity === null || data.capacity === '' ? null : Number(data.capacity),
    requireFeePaid: Boolean(data.requireFeePaid),
    status: data.status || 'OPEN',
    badgeLabel: data.badgeLabel || '참여자 모집',
    imageUrl: data.imageUrl || '/assets/home/event-mt.webp',
  })
  const refreshCalendarDates = async (values) => {
    const keys = [
      ...new Set(
        values
          .filter(Boolean)
          .map((v) => {
            const d = new Date(v)
            return Number.isNaN(d.getTime()) ? null : `${d.getFullYear()}-${d.getMonth() + 1}`
          })
          .filter(Boolean),
      ),
    ]
    await Promise.all(
      keys.map((k) => {
        const [y, m] = k.split('-').map(Number)
        return loadCalendarMonth(y, m)
      }),
    )
  }
  const addEvent = async (data) => {
    const saved = await adminServerApi.createEvent(eventPayload(data))
    update((prev) => ({
      ...prev,
      events: isPublicEvent(saved)
        ? [normalizeEvent({ ...data, ...saved }), ...prev.events.filter((e) => e.id !== saved.id)]
        : prev.events.filter((e) => e.id !== saved.id),
      adminEvents: [
        normalizeEvent({ ...data, ...saved }),
        ...prev.adminEvents.filter((e) => e.id !== saved.id),
      ],
      auditLog: log(prev, `${saved.title} 이벤트를 등록했습니다.`),
    }))
    await refreshCalendarDates([saved.applyStartAt, saved.applyEndAt, saved.startAt, saved.endAt])
    await hydrateAdmin().catch(() => {})
    return saved.id
  }
  const updateEvent = async (id, data) => {
    const saved = await adminServerApi.updateEvent(id, eventPayload(data))
    update((prev) => {
      const merged = normalizeEvent({
        ...(prev.events.find((e) => e.id === Number(id)) ?? {}),
        ...data,
        ...saved,
      })
      const publicEvents = isPublicEvent(saved)
        ? [merged, ...prev.events.filter((e) => e.id !== Number(id))]
        : prev.events.filter((e) => e.id !== Number(id))
      return {
        ...prev,
        events: publicEvents,
        adminEvents: prev.adminEvents.map((e) =>
          e.id === Number(id) ? normalizeEvent({ ...e, ...data, ...saved }) : e,
        ),
        auditLog: log(prev, `${saved.title} 이벤트를 수정했습니다.`),
      }
    })
    await refreshCalendarDates([saved.applyStartAt, saved.applyEndAt, saved.startAt, saved.endAt])
    await hydrateAdmin().catch(() => {})
    return saved
  }
  const deleteEvent = async (id) => {
    const target = state.events.find((e) => e.id === Number(id))
    await adminServerApi.deleteEvent(id)
    update((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== Number(id)),
      adminEvents: prev.adminEvents.filter((e) => e.id !== Number(id)),
      calendarItems: prev.calendarItems.filter(
        (i) => !(i.type === 'EVENT' && i.linkedEntityId === Number(id)),
      ),
      auditLog: log(prev, `${target?.title ?? `이벤트 #${id}`}를 삭제했습니다.`),
    }))
    await refreshCalendarDates([
      target?.applyStartAt,
      target?.applyEndAt,
      target?.startAt,
      target?.endAt,
    ])
    await hydrateAdmin().catch(() => {})
  }

  const addNotice = async (data) => {
    const saved = await adminServerApi.createNotice(data)
    update((prev) => ({
      ...prev,
      notices: [saved, ...prev.notices.filter((n) => n.id !== saved.id)],
      auditLog: log(prev, `${saved.title} 공지를 게시했습니다.`),
    }))
    return saved.id
  }
  const updateNotice = async (id, data) => {
    const saved = await adminServerApi.updateNotice(id, data)
    update((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => (n.id === Number(id) ? saved : n)),
      auditLog: log(prev, `${saved.title} 공지를 수정했습니다.`),
    }))
    return saved
  }
  const deleteNotice = async (id) => {
    const target = state.notices.find((n) => n.id === Number(id))
    await adminServerApi.deleteNotice(id)
    update((prev) => ({
      ...prev,
      notices: prev.notices.filter((n) => n.id !== Number(id)),
      auditLog: log(prev, `${target?.title ?? `공지 #${id}`}를 삭제했습니다.`),
    }))
  }

  const submitSurvey = async (id, answers) => {
    const saved = await surveyApi.submit(Number(id), answers)
    update((prev) => ({
      ...prev,
      surveys: prev.surveys.map((s) =>
        s.id === Number(id) ? { ...s, responses: (s.responses ?? 0) + 1 } : s,
      ),
    }))
    return saved
  }
  const surveyPayload = (data) => ({
    ...data,
    startAt: toServerDate(data.startAt),
    endAt: toServerDate(data.endAt),
    status: data.status || 'OPEN',
    subtitle: data.subtitle || '설문에 참여해 주세요.',
    questions: data.questions ?? [],
  })
  const addSurvey = async (data) => {
    const saved = await adminServerApi.createSurvey(surveyPayload(data))
    update((prev) => ({
      ...prev,
      surveys: [saved, ...prev.surveys.filter((s) => s.id !== saved.id)],
      auditLog: log(prev, `${saved.title} 설문을 생성했습니다.`),
    }))
    await refreshCalendarDates([saved.startAt, saved.endAt])
    return saved.id
  }
  const updateSurvey = async (id, data) => {
    const saved = await adminServerApi.updateSurvey(id, surveyPayload(data))
    update((prev) => ({
      ...prev,
      surveys: prev.surveys.map((s) => (s.id === Number(id) ? saved : s)),
      auditLog: log(prev, `${saved.title} 설문을 수정했습니다.`),
    }))
    await refreshCalendarDates([saved.startAt, saved.endAt])
    return saved
  }
  const deleteSurvey = async (id) => {
    const target = state.surveys.find((s) => s.id === Number(id))
    await adminServerApi.deleteSurvey(id)
    update((prev) => ({
      ...prev,
      surveys: prev.surveys.filter((s) => s.id !== Number(id)),
      calendarItems: prev.calendarItems.filter(
        (i) => !(i.type === 'SURVEY' && i.linkedEntityId === Number(id)),
      ),
      auditLog: log(prev, `${target?.title ?? `설문 #${id}`}를 삭제했습니다.`),
    }))
    await refreshCalendarDates([target?.startAt, target?.endAt])
  }

  const calendarPayload = (data) => ({
    title: data.title,
    startsAt: toServerDate(data.startsAt),
    endsAt: toServerDate(data.endsAt),
    type: data.type || 'MANUAL',
  })
  const addCalendarItem = async (data) => {
    const saved = await adminServerApi.createCalendarItem(calendarPayload(data))
    update((prev) => ({
      ...prev,
      calendarItems: [saved, ...prev.calendarItems.filter((i) => i.id !== saved.id)],
      auditLog: log(prev, `${saved.title} 일정을 추가했습니다.`),
    }))
    return saved.id
  }
  const updateCalendarItem = async (id, data) => {
    const saved = await adminServerApi.updateCalendarItem(id, calendarPayload(data))
    update((prev) => ({
      ...prev,
      calendarItems: prev.calendarItems.map((i) => (String(i.id) === String(id) ? saved : i)),
      auditLog: log(prev, `${saved.title} 일정을 수정했습니다.`),
    }))
    return saved
  }
  const deleteCalendarItem = async (id) => {
    await adminServerApi.deleteCalendarItem(id)
    update((prev) => ({
      ...prev,
      calendarItems: prev.calendarItems.filter((i) => String(i.id) !== String(id)),
      auditLog: log(prev, `일정 #${id}를 삭제했습니다.`),
    }))
  }

  const spendingPayload = (data) => ({
    date: toServerDate(data.date),
    category: data.category,
    title: data.title,
    income: Number(data.income || 0),
    expense: Number(data.expense || 0),
    proof: Boolean(data.proof),
  })
  const addSpending = async (data) => {
    const saved = await adminServerApi.createSpending(spendingPayload(data))
    update((prev) => ({
      ...prev,
      spending: [saved, ...prev.spending.filter((x) => x.id !== saved.id)],
      auditLog: log(prev, `${saved.title} 사용 내역을 등록했습니다.`),
    }))
    return saved.id
  }
  const updateSpending = async (id, data) => {
    const saved = await adminServerApi.updateSpending(id, spendingPayload(data))
    update((prev) => ({
      ...prev,
      spending: prev.spending.map((x) => (x.id === Number(id) ? saved : x)),
      auditLog: log(prev, `${saved.title} 사용 내역을 수정했습니다.`),
    }))
    return saved
  }
  const deleteSpending = async (id) => {
    await adminServerApi.deleteSpending(id)
    update((prev) => ({
      ...prev,
      spending: prev.spending.filter((x) => x.id !== Number(id)),
      auditLog: log(prev, `사용 내역 #${id}를 삭제했습니다.`),
    }))
  }
  const updateAdminSettings = (data) =>
    update((prev) => ({ ...prev, adminProfile: { ...prev.adminProfile, ...data } }))
  const replyInquiry = (id, text, { close = false } = {}) =>
    update((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((x) =>
        String(x.id) === String(id)
          ? {
              ...x,
              status: close ? 'CLOSED' : 'IN_PROGRESS',
              answer: text,
              updatedAt: nowLabel(),
              messages: [
                ...(x.messages ?? []),
                { id: nextId(), role: 'council', text, createdAt: nowLabel() },
              ],
            }
          : x,
      ),
    }))

  const ensureBotConversation = () => {
    let id = state.activeBotConversationId
    if (id && state.conversations.some((c) => c.id === id)) return id
    id = `bot-${nextId()}`
    update((prev) => ({
      ...prev,
      activeBotConversationId: id,
      conversations: [
        {
          id,
          type: 'BOT',
          title: 'AI 챗봇 상담',
          updatedAt: nowLabel(),
          preview: '새 상담',
          messages: [
            {
              id: nextId(),
              role: 'assistant',
              topic: 'welcome',
              title: '무엇을 도와드릴까요?',
              text: CHATBOT_WELCOME,
              createdAt: nowLabel(),
            },
          ],
        },
        ...prev.conversations,
      ],
    }))
    return id
  }
  const sendBotMessage = (conversationId, text) => {
    const current = stateRef.current
    if (!current.session.loggedIn) throw new Error('AI 챗봇은 로그인 후 이용할 수 있습니다.')
    const q = text.trim()
    if (!q) return
    const id = conversationId || ensureBotConversation()
    const currentConversation = current.conversations.find((c) => String(c.id) === String(id))
    const recentMessages = (currentConversation?.messages ?? []).slice(-6)
    const previousTopic = [...recentMessages]
      .reverse()
      .find((message) => message.role === 'assistant' && message.topic)?.topic
    // 직전 챗봇 답변이 "어떤 행사인지" 물었으면 그 후보 목록을 넘긴다. 한 번 답하면 사라진다.
    const pending = [...recentMessages]
      .reverse()
      .find((message) => message.role === 'assistant')?.pending
    const ruleAnswer = answerChatbot(q, {
      loggedIn: current.session.loggedIn,
      user: current.session.user,
      events: current.events,
      applications: current.applications,
      cancellations: current.cancellations,
      surveys: current.surveys,
      recentMessages,
      previousTopic,
      pending,
    })
    update((prev) => ({
      ...prev,
      activeBotConversationId: id,
      conversations: prev.conversations.map((c) =>
        String(c.id) === String(id)
          ? {
              ...c,
              updatedAt: nowLabel(),
              preview: q,
              messages: [
                ...c.messages,
                { id: nextId(), role: 'user', text: q, createdAt: nowLabel() },
              ],
            }
          : c,
      ),
    }))
    // 규칙이 답할 수 있으면 규칙 답변 하나만 보여 준다. 규칙이 모를 때만 Gemini에게 묻고, Gemini도 실패하면 규칙의 안내 문구를 쓴다.
    const askGemini = !ruleAnswer.resolved && ruleAnswer.topic !== 'human'
    const reply = askGemini
      ? chatbotApi
          .send(
            q,
            recentMessages.map(
              (m) =>
                `${m.role === 'user' ? '사용자' : '챗봇'}: ${String(m.text ?? '').slice(0, 500)}`,
            ),
          )
          .then((r) =>
            r?.resolved
              ? { topic: 'gemini', title: null, text: r.text, action: null, resolved: true }
              : ruleAnswer,
          )
          .catch(() => ruleAnswer)
      : Promise.resolve(ruleAnswer)
    return reply.then((answer) => {
      const timer = setTimeout(
        () =>
          update((prev) => ({
            ...prev,
            conversations: prev.conversations.map((c) =>
              String(c.id) === String(id)
                ? {
                    ...c,
                    updatedAt: nowLabel(),
                    preview: answer.text,
                    messages: [
                      ...c.messages,
                      {
                        id: nextId(),
                        role: 'assistant',
                        topic: answer.topic,
                        title: answer.title,
                        text: answer.text,
                        action: answer.action,
                        pending: answer.pending,
                        choices: answer.choices,
                        createdAt: nowLabel(),
                        escalationOffer: !answer.resolved,
                      },
                    ],
                  }
                : c,
            ),
            notifications: localNotify(prev, {
              title: 'AI 챗봇 답변이 도착했습니다.',
              body: answer.text.slice(0, 55),
              type: 'CHATBOT',
              to: `/chatbot?conversation=${id}`,
            }),
          })),
        askGemini ? 0 : 450,
      )
      timers.current.push(timer)
    })
  }
  // 브라우저에 저장된 상담 상태는 관리자가 방금 종료한 사실을 아직 모를 수 있다.
  // 연결 여부는 항상 서버가 판단하게 해야 종료된 상담 대신 새 상담이 생성된다.
  // 서버의 createOrReuse가 진행 중 상담은 재사용하므로 중복 상담도 생기지 않는다.
  const escalateToHuman = async (botConversationId) => {
    const saved = mapServerConversation(await chatApi.create(botConversationId || null, ''))
    update((prev) => ({
      ...prev,
      conversations: [
        saved,
        ...prev.conversations.filter((c) => String(c.id) !== String(saved.id)),
      ],
    }))
    return saved.id
  }
  const sendHumanMessage = async (conversationId, text) => {
    const q = text.trim()
    if (!q) return
    const saved = await chatApi.send(conversationId, q)
    update((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        String(c.id) === String(conversationId)
          ? {
              ...c,
              status: 'WAITING',
              updatedAt: saved.createdAt,
              preview: saved.text,
              messages: [...c.messages, saved],
            }
          : c,
      ),
    }))
    return saved
  }
  const sendCouncilMessage = async (conversationId, text, { close = false } = {}) => {
    const reply = text.trim()
    if (!reply) return
    const saved = await chatApi.adminSend(conversationId, reply, close)
    update((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        String(c.id) === String(conversationId)
          ? {
              ...c,
              status: close ? 'CLOSED' : 'IN_PROGRESS',
              updatedAt: saved.createdAt,
              preview: saved.text,
              messages: [...c.messages, saved],
            }
          : c,
      ),
    }))
    return saved
  }

  const adminStats = useMemo(() => {
    const ongoingEvents = state.events.filter(
      (e) => e.status === 'OPEN' || e.status === 'ALWAYS',
    ).length
    const paidCount = state.metrics.paidCount,
      unpaidCount = state.metrics.unpaidCount,
      total = paidCount + unpaidCount
    return {
      ongoingEvents,
      totalApplicants: state.metrics.totalApplicants,
      paidCount,
      unpaidCount,
      paymentRate: total ? Math.round((paidCount / total) * 1000) / 10 : 0,
      weeklyApplicants: state.metrics.weeklyApplicants,
      weeklyPaid: state.metrics.weeklyPaid,
      weeklyInquiries: state.metrics.weeklyInquiries,
      monthlyRevenue: state.metrics.monthlyRevenue,
    }
  }, [state.events, state.metrics])
  const resetDemoState = () => {
    authApi.clear()
    localStorage.removeItem(STORAGE_KEY)
    setState({ ...initialState, authLoading: false })
  }
  const value = useMemo(
    () => ({
      ...state,
      adminStats,
      isFavorite: (id) => state.favoriteIds.includes(Number(id)),
      isApplied: (id) => state.applications.some((x) => x.eventId === Number(id)),
      login,
      signup,
      sendEmailCode,
      verifyEmailCode,
      logout,
      refreshMe,
      toggleFavorite,
      applyEvent,
      cancelEvent,
      markNotificationRead,
      markAllNotificationsRead,
      sendPromotionPreview,
      markAdminNotificationRead,
      markAllAdminNotificationsRead,
      sendPromotionRecommendation,
      uploadFeeMembers,
      updateMember,
      allowParticipationReapply,
      hydrateAdmin,
      loadPublic,
      loadCalendarMonth,
      addEvent,
      updateEvent,
      deleteEvent,
      addNotice,
      updateNotice,
      deleteNotice,
      addSurvey,
      updateSurvey,
      deleteSurvey,
      submitSurvey,
      addCalendarItem,
      updateCalendarItem,
      deleteCalendarItem,
      updateAdminSettings,
      addSpending,
      updateSpending,
      deleteSpending,
      replyInquiry,
      updateProfile,
      sendBotMessage,
      escalateToHuman,
      sendHumanMessage,
      sendCouncilMessage,
      resetDemoState,
    }),
    [state, adminStats],
  )
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}
export const useAppState = () => {
  const value = useContext(AppStateContext)
  if (!value) throw new Error('useAppState must be used inside AppStateProvider')
  return value
}
