/**
 * Cấu hình chỉ số và mục tiêu (targets) của dashboard.
 * Chỉnh file này để thay đổi ngưỡng tô màu và mục tiêu KPI.
 *
 * Rule hiển thị %:
 * - Số chẵn: xx%
 * - Số lẻ: xx.xx%
 * Toàn bộ UI phải dùng formatter chung trong src/utils/formatters.js
 */

export const DASHBOARD_SETTINGS = {
  targets: {
    totalKpi: 90,
    sla: 90,
    slaFirst: 90,
  },

  backlogTargets: {
    glt: 20,
    kn: 30,
    tdtt: 0,
    tv: 0,
  },

  glossary: {
    GLT: "Giao Lấy Trả",
    KN: "Khiếu Nại",
    TDTT: "Thay Đổi Thông Tin",
    TV: "Tư Vấn",
  },

  weights: {
    backlog: 30,
    sla: 40,
    slaFirst: 30,
  },
};
