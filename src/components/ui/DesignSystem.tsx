import React from "react";
import { LucideIcon, Check, AlertTriangle, Clock, TrendingUp, X } from "lucide-react";

// ==========================================
// BUTTONS
// ==========================================

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  isLoading?: boolean;
}

export const PrimaryButton: React.FC<ButtonProps> = ({
  children,
  className = "",
  variant = "primary",
  size = "md",
  icon: Icon,
  iconPosition = "left",
  isLoading = false,
  disabled,
  ...props
}) => {
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs font-semibold gap-1.5",
    md: "px-4 py-2 text-sm font-semibold gap-2",
    lg: "px-5 py-2.5 text-base font-bold gap-2.5",
  };

  const variantClasses = {
    primary: "bg-[#84340e] hover:bg-[#6e2b0c] text-white shadow-xs focus:ring-2 focus:ring-[#84340e]/30 active:scale-[0.98]",
    secondary: "bg-[#f4f3f1] hover:bg-[#eae8e5] text-[#1a1c1a] border border-[#E5E1D8] focus:ring-2 focus:ring-[#84340e]/20 active:scale-[0.98]",
    outline: "bg-white hover:bg-[#f4f3f1] text-[#1a1c1a] border border-[#E5E1D8] focus:ring-2 focus:ring-[#84340e]/20 active:scale-[0.98]",
    ghost: "bg-transparent hover:bg-[#f4f3f1] text-[#6B665F] hover:text-[#1a1c1a] active:scale-[0.98]",
    danger: "bg-[#B53D3D] hover:bg-[#962e2e] text-white focus:ring-2 focus:ring-[#B53D3D]/30 active:scale-[0.98]",
  };

  return (
    <button
      className={`inline-flex items-center justify-center rounded-lg transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
      ) : (
        Icon && iconPosition === "left" && <Icon className="w-4 h-4 shrink-0" />
      )}
      <span>{children}</span>
      {!isLoading && Icon && iconPosition === "right" && <Icon className="w-4 h-4 shrink-0" />}
    </button>
  );
};

export const SecondaryButton: React.FC<ButtonProps> = (props) => (
  <PrimaryButton variant="secondary" {...props} />
);

// ==========================================
// STATUS BADGES
// ==========================================

export type StatusType =
  | "needs-attention"
  | "healthy"
  | "monitoring"
  | "overdue"
  | "due-soon"
  | "pending"
  | "paid"
  | "accretive"
  | "neutral"
  | "dilutive"
  | "draft"
  | "sent"
  | "accepted"
  | "rejected";

export const StatusBadge: React.FC<{
  status: StatusType | string;
  label?: string;
  className?: string;
}> = ({ status, label, className = "" }) => {
  const norm = String(status || "").toLowerCase().trim();

  let text = label || status;
  let bgClasses = "bg-[#f4f3f1] text-[#6B665F] border-[#E5E1D8]";
  let dotColor = "bg-[#6B665F]";

  if (norm.includes("attention") || norm.includes("danger") || norm.includes("critical") || norm.includes("high exposure") || norm.includes("14d late") || norm.includes("overdue") || norm.includes("dilutive") || norm.includes("rejected")) {
    bgClasses = "bg-[#ffeceb] text-[#B53D3D] border-[#fecaca]";
    dotColor = "bg-[#B53D3D]";
  } else if (norm.includes("healthy") || norm.includes("good") || norm.includes("paid") || norm.includes("accretive") || norm.includes("accepted") || norm.includes("pays early") || norm.includes("low risk")) {
    bgClasses = "bg-[#edf7ee] text-[#2d5738] border-[#c7e9ce]";
    dotColor = "bg-[#2d5738]";
  } else if (norm.includes("monitoring") || norm.includes("due soon") || norm.includes("pending") || norm.includes("neutral") || norm.includes("medium")) {
    bgClasses = "bg-[#fcf4e8] text-[#84340e] border-[#fbd38d]";
    dotColor = "bg-[#84340e]";
  } else if (norm.includes("draft") || norm.includes("sent")) {
    bgClasses = "bg-[#e0f2fe] text-[#0369a1] border-[#bae6fd]";
    dotColor = "bg-[#0369a1]";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${bgClasses} whitespace-nowrap ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <span>{text}</span>
    </span>
  );
};

// ==========================================
// METRIC CARD
// ==========================================

export interface MetricCardProps {
  id?: string;
  label: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  trendDirection?: "up" | "down" | "neutral";
  icon?: LucideIcon;
  variant?: "default" | "highlight" | "danger";
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  id,
  label,
  value,
  subtitle,
  trend,
  trendDirection = "neutral",
  icon: Icon,
  variant = "default",
  action,
  className = "",
}) => {
  const isHighlight = variant === "highlight";
  const isDanger = variant === "danger";

  return (
    <div
      id={id}
      className={`relative p-6 rounded-2xl border transition-all duration-200 ${
        isHighlight
          ? "bg-[#84340e] text-white border-[#84340e] shadow-sm"
          : isDanger
          ? "bg-white text-[#1a1c1a] border-[#fecaca]"
          : "bg-white text-[#1a1c1a] border-[#E5E1D8]"
      } ${className}`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p
            className={`text-xs font-bold tracking-wider uppercase ${
              isHighlight ? "text-[#ffdbcf]" : "text-[#6B665F]"
            }`}
          >
            {label}
          </p>
          <div
            className={`text-3xl font-extrabold tracking-tight ${
              isHighlight
                ? "text-white"
                : isDanger
                ? "text-[#B53D3D]"
                : "text-[#1a1c1a]"
            }`}
          >
            {value}
          </div>
        </div>

        {Icon && (
          <div
            className={`p-2.5 rounded-xl ${
              isHighlight
                ? "bg-white/15 text-white"
                : isDanger
                ? "bg-[#ffeceb] text-[#B53D3D]"
                : "bg-[#f4f3f1] text-[#6B665F]"
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between text-xs">
          {trend && (
            <span
              className={`font-semibold flex items-center gap-1 ${
                isHighlight
                  ? "text-[#ffdbcf]"
                  : trendDirection === "up"
                  ? "text-[#2d5738]"
                  : trendDirection === "down"
                  ? "text-[#B53D3D]"
                  : "text-[#6B665F]"
              }`}
            >
              {trendDirection === "up" && "↗"}
              {trendDirection === "down" && "↘"}
              {trend}
            </span>
          )}
          {subtitle && (
            <span
              className={`truncate ${
                isHighlight ? "text-[#ffdbcf]/90" : "text-[#6B665F]"
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}

      {action && (
        <button
          onClick={action.onClick}
          className={`mt-4 w-full py-1.5 px-3 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
            isHighlight
              ? "bg-white text-[#84340e] hover:bg-[#ffdbcf]"
              : "bg-[#f4f3f1] text-[#1a1c1a] hover:bg-[#E5E1D8]"
          }`}
        >
          {action.label}
        </button>
      )}
    </div>
  );
};

// ==========================================
// RECOMMENDATION CARD (What Needs Attention)
// ==========================================

export interface RecommendationCardProps {
  id?: string;
  initials?: string;
  title: string;
  badge?: string;
  description: string;
  reason?: string;
  actionLabel: string;
  onAction: () => void;
  className?: string;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  id,
  initials,
  title,
  badge,
  description,
  reason,
  actionLabel,
  onAction,
  className = "",
}) => {
  return (
    <div
      id={id}
      className={`p-5 rounded-2xl bg-white border border-[#E5E1D8] flex flex-col justify-between transition-all hover:border-[#84340e]/40 hover:shadow-xs ${className}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            {initials && (
              <div className="w-8 h-8 rounded-lg bg-[#f4f3f1] text-[#1a1c1a] font-bold text-xs flex items-center justify-center border border-[#E5E1D8]">
                {initials}
              </div>
            )}
            <h4 className="text-sm font-bold text-[#1a1c1a]">{title}</h4>
          </div>

          {badge && <StatusBadge status={badge} />}
        </div>

        <p className="text-xs text-[#6B665F] leading-relaxed mb-3">{description}</p>
        {reason && (
          <p className="text-[11px] text-[#84340e] font-medium mb-3 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{reason}</span>
          </p>
        )}
      </div>

      <PrimaryButton
        variant="secondary"
        size="sm"
        onClick={onAction}
        className="w-full mt-2 font-medium"
      >
        {actionLabel}
      </PrimaryButton>
    </div>
  );
};

// ==========================================
// SECTION HEADER
// ==========================================

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  badge?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, badge, action, className = "" }) => {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 ${className}`}>
      <div>
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-bold text-[#1a1c1a] tracking-tight">{title}</h2>
          {badge && (
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[#f4f3f1] text-[#6B665F] border border-[#E5E1D8]">
              {badge}
            </span>
          )}
        </div>
        {subtitle && <p className="text-xs text-[#6B665F] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};

// ==========================================
// FORM FIELD
// ==========================================

export const FormField: React.FC<{
  id: string;
  label: string;
  error?: string;
  helpText?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ id, label, error, helpText, children, className = "" }) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={id} className="block text-xs font-bold text-[#1a1c1a]">
        {label}
      </label>
      {children}
      {helpText && !error && <p className="text-[11px] text-[#6B665F]">{helpText}</p>}
      {error && <p className="text-[11px] text-[#B53D3D] font-medium">{error}</p>}
    </div>
  );
};

// ==========================================
// MODAL
// ==========================================

export const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ isOpen, onClose, title, description, children, maxWidth = "max-w-lg" }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className={`w-full ${maxWidth} bg-white rounded-2xl border border-[#E5E1D8] shadow-lg p-6 space-y-4 overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-center justify-between border-b border-[#E5E1D8] pb-3">
          <div>
            <h3 className="text-base font-bold text-[#1a1c1a]">{title}</h3>
            {description && <p className="text-xs text-[#6B665F] mt-0.5">{description}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#6B665F] hover:bg-[#f4f3f1] hover:text-[#1a1c1a] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 pr-1">{children}</div>
      </div>
    </div>
  );
};

// ==========================================
// EMPTY & LOADING STATES
// ==========================================

export const EmptyState: React.FC<{
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: {
    label: string;
    onClick: () => void;
  };
}> = ({ title, description, icon: Icon, action }) => {
  return (
    <div className="p-10 rounded-2xl bg-white border border-[#E5E1D8] text-center flex flex-col items-center justify-center space-y-3">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#f4f3f1] text-[#6B665F] flex items-center justify-center mb-1">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h4 className="text-sm font-bold text-[#1a1c1a]">{title}</h4>
      <p className="text-xs text-[#6B665F] max-w-sm">{description}</p>
      {action && (
        <PrimaryButton size="sm" onClick={action.onClick} className="mt-2">
          {action.label}
        </PrimaryButton>
      )}
    </div>
  );
};

export const LoadingState: React.FC<{ message?: string }> = ({
  message = "Loading data...",
}) => {
  return (
    <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
      <div className="w-8 h-8 border-3 border-[#84340e] border-t-transparent rounded-full animate-spin" />
      <p className="text-xs font-semibold text-[#6B665F]">{message}</p>
    </div>
  );
};
