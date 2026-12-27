"use client";

import { cn } from "../cn";
import { supportLabels } from "../labels";
import { useSupportLayout } from "../layout";
import type { SupportMessageItem } from "../types";
import { Avatar } from "../ui/avatar";
import { AttachmentCard } from "./attachment-card";
import { firstNameOf } from "../format";

interface MessageRowProps {
  item: SupportMessageItem;
  grouped: boolean;
  customerName: string;
  customerSrc?: string;
}

/** Customer or agent chat bubble with author/time meta and trailing attachments. */
export function MessageRow({ item, grouped, customerName, customerSrc }: MessageRowProps) {
  const { narrow, tiny } = useSupportLayout();
  const fromCustomer = item.author === "customer";
  const author = fromCustomer ? customerName : supportLabels.thread.you;

  return (
    <div className={cn("flex items-start gap-2.5", grouped ? "mt-1" : "mt-3", !fromCustomer && "justify-end")}>
      {fromCustomer ? <Avatar name={customerName} src={customerSrc} size={28} /> : null}
      <div
        className={cn(
          "flex min-w-0 max-w-[min(76%,520px)] flex-col gap-1.5",
          narrow && "max-w-[86%]",
          tiny && "max-w-[88%]",
          fromCustomer ? "items-start" : "ms-auto items-end",
        )}
      >
        <div className="flex items-baseline gap-2 px-0.5 text-xs leading-4">
          <span className="font-medium text-foreground">{author}</span>
          <span className="text-muted tabular-nums">{item.time}</span>
        </div>
        <div
          className={cn(
            "max-w-full whitespace-pre-line break-words rounded-2xl px-3 py-2 text-sm leading-[1.5] text-foreground",
            fromCustomer
              ? "rounded-es-[6px] bg-foreground/5 dark:bg-foreground/[0.08]"
              : "rounded-ee-[6px] bg-accent/10 dark:bg-accent/[0.14]",
          )}
        >
          {item.text}
        </div>
        {item.attachments && item.attachments.length > 0
          ? item.attachments.map((attachment) => (
              <AttachmentCard
                key={attachment.id}
                attachment={attachment}
                time={item.time}
                sharedBy={firstNameOf(customerName)}
              />
            ))
          : null}
        {item.delivery ? (
          <span className="px-0.5 text-[11.5px] leading-[14px] text-muted">{item.delivery}</span>
        ) : null}
      </div>
    </div>
  );
}
