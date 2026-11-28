"use client";

import type { Icon, IconProps } from "@phosphor-icons/react";
import { forwardRef } from "react";
import * as Iconly from "react-iconly";
import type { IconProps as IconlyProps } from "react-iconly";

function wrap(Glyph: React.FC<IconlyProps>, name: string): Icon {
  const Wrapped = forwardRef<SVGSVGElement, IconProps>(function IconlyIcon(
    { weight, color, size: _size, mirrored: _mirrored, alt, className, ...props },
    ref,
  ) {
    void _size;
    void _mirrored;
    return (
      <Glyph
        {...(props as object)}
        {...({ ref, className: className ?? "size-6" } as object)}
        label={alt}
        set={weight === "fill" ? "bold" : "light"}
        primaryColor={color ?? "currentColor"}
      />
    );
  });
  Wrapped.displayName = name;
  return Wrapped as unknown as Icon;
}

export const HomeIcon = wrap(Iconly.Home, "HomeIcon");
export const ActivityIcon = wrap(Iconly.Activity, "ActivityIcon");
export const TickSquareIcon = wrap(Iconly.TickSquare, "TickSquareIcon");
export const DownloadIcon = wrap(Iconly.Download, "DownloadIcon");
export const UploadIcon = wrap(Iconly.Upload, "UploadIcon");
export const PeopleIcon = wrap(Iconly.People, "PeopleIcon");
export const UserIcon = wrap(Iconly.User, "UserIcon");
export const AddUserIcon = wrap(Iconly.AddUser, "AddUserIcon");
export const ChatIcon = wrap(Iconly.Chat, "ChatIcon");
export const SwapIcon = wrap(Iconly.Swap, "SwapIcon");
export const SettingIcon = wrap(Iconly.Setting, "SettingIcon");
export const WalletIcon = wrap(Iconly.Wallet, "WalletIcon");
export const ShieldDoneIcon = wrap(Iconly.ShieldDone, "ShieldDoneIcon");
export const ShieldFailIcon = wrap(Iconly.ShieldFail, "ShieldFailIcon");
export const GraphIcon = wrap(Iconly.Graph, "GraphIcon");
export const WorkIcon = wrap(Iconly.Work, "WorkIcon");
export const NotificationIcon = wrap(Iconly.Notification, "NotificationIcon");
export const LogoutIcon = wrap(Iconly.Logout, "LogoutIcon");
export const SearchIcon = wrap(Iconly.Search, "SearchIcon");
export const FilterIcon = wrap(Iconly.Filter, "FilterIcon");
export const CalendarIcon = wrap(Iconly.Calendar, "CalendarIcon");
export const DocumentIcon = wrap(Iconly.Document, "DocumentIcon");
export const PaperIcon = wrap(Iconly.Paper, "PaperIcon");
export const EditIcon = wrap(Iconly.Edit, "EditIcon");
export const DeleteIcon = wrap(Iconly.Delete, "DeleteIcon");
export const LockIcon = wrap(Iconly.Lock, "LockIcon");
export const UnlockIcon = wrap(Iconly.Unlock, "UnlockIcon");
export const ShowIcon = wrap(Iconly.Show, "ShowIcon");
export const HideIcon = wrap(Iconly.Hide, "HideIcon");
export const MessageIcon = wrap(Iconly.Message, "MessageIcon");
export const SendIcon = wrap(Iconly.Send, "SendIcon");
export const DangerIcon = wrap(Iconly.Danger, "DangerIcon");
export const InfoCircleIcon = wrap(Iconly.InfoCircle, "InfoCircleIcon");
export const TimeCircleIcon = wrap(Iconly.TimeCircle, "TimeCircleIcon");
export const MoreCircleIcon = wrap(Iconly.MoreCircle, "MoreCircleIcon");
export const PlusIcon = wrap(Iconly.Plus, "PlusIcon");
export const ArrowLeftIcon = wrap(Iconly.ArrowLeft, "ArrowLeftIcon");
export const ArrowRightIcon = wrap(Iconly.ArrowRight, "ArrowRightIcon");
export const ChevronDownIcon = wrap(Iconly.ChevronDown, "ChevronDownIcon");
export const ChevronRightIcon = wrap(Iconly.ChevronRight, "ChevronRightIcon");
export const ChevronLeftIcon = wrap(Iconly.ChevronLeft, "ChevronLeftIcon");
export const PasswordIcon = wrap(Iconly.Password, "PasswordIcon");
export const PaperUploadIcon = wrap(Iconly.PaperUpload, "PaperUploadIcon");
export const PaperDownloadIcon = wrap(Iconly.PaperDownload, "PaperDownloadIcon");
