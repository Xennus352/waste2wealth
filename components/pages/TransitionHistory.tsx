"use client";
import { usePreferences } from "@/context/PreferencesContext";
import { useInfiniteRecords } from "@/lib/hooks/use-infinite-records";
import InfiniteLoader from "./InfiniteLoader";
import { ArrowDownLeft, ArrowUpRight, Award, Coins, History, Trophy } from "lucide-react";

interface Transaction {
  id: string;
  type: string;
  amount: number;
  status: string;
  created_at: string;
  is_demo?: boolean;
  product?: { title: string; photo?: string } | null;
  counterparty?: string | null;
  reason?: string;
}

export default function TransitionHistory() {
  const { t, language } = usePreferences();
  const { records, loading, error, hasMore, loadMore, reload } = useInfiniteRecords<Transaction>(
    "/api/transactions",
    15,
  );

  return (
    <div>
      {records.map((item) => {
        const debit = ["transfer", "spend", "admin_debit"].includes(item.type);
        const isEngagementReward = item.type === "engagement_reward";
        const isGameReward = item.type === "game_reward";
        const isPurchase = item.type === "points_purchase";
        const fallback = isGameReward
          ? t("Game reward")
          : isEngagementReward
            ? t("Engagement reward")
          : isPurchase
            ? t("Points purchase")
            : item.product?.title ||
              t(
                item.type === "spend"
                  ? "Product purchase"
                  : item.type.startsWith("admin_")
                    ? "Admin adjustment"
                    : item.type === "refund"
                      ? "Refund"
                      : debit
                        ? "Transferred"
                        : "Points received",
              );

        return (
          <div className="transaction-row animated-record" key={item.id}>
            <span className="transaction-icon">
              {item.product?.photo ? (
                <img
                  src={item.product.photo}
                  alt=""
                  className="w-full h-full rounded-lg object-cover"
                  loading="lazy"
                />
              ) : isPurchase ? (
                <Coins size={20} />
              ) : isEngagementReward ? (
                <Award size={20} />
              ) : isGameReward ? (
                <Trophy size={20} />
              ) : debit ? (
                <ArrowUpRight size={20} />
              ) : (
                <ArrowDownLeft size={20} />
              )}
            </span>
            <div>
              <h3>
                {item.reason || fallback}
                {item.is_demo && <span className="demo-badge ml-2">{t("Demo")}</span>}
              </h3>
              {item.counterparty && <p>{item.counterparty}</p>}
              <p>
                {new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(item.created_at))}
              </p>
            </div>
            <div className="transaction-amount">
              {debit ? "−" : "+"}
              {item.amount.toLocaleString()}
              <small>{t("points")}</small>
            </div>
          </div>
        );
      })}
      {!loading && !error && !records.length && (
        <div className="empty-state">
          <History size={32} />
          <h3>{t("No transactions yet")}</h3>
          <p>{t("Your point activity will appear here.")}</p>
        </div>
      )}
      <InfiniteLoader
        loading={loading}
        error={error}
        hasMore={hasMore}
        onLoadMore={error && !records.length ? reload : loadMore}
      />
    </div>
  );
}
