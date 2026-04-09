import {
  useListLeaves,
  useGetMe,
  useUpdateLeave,
  getListLeavesQueryKey,
  getGetDashboardSummaryQueryKey,
  getListBalancesQueryKey,
} from "@workspace/api-client-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Search, Filter, CheckCircle2, XCircle, Eye, Loader2 } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function LeavesList() {
  const { data: user } = useGetMe();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [actioningId, setActioningId] = useState<number | null>(null);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const updateLeave = useUpdateLeave();

  const isManager = user?.role === "manager";

  const queryParams = {
    ...(statusFilter !== "all" ? { status: statusFilter as any } : {}),
  };

  const { data: leaves, isLoading } = useListLeaves(queryParams, {
    query: { queryKey: getListLeavesQueryKey(queryParams) },
  });

  const filteredLeaves =
    leaves?.filter((leave) => {
      if (!search) return true;
      const s = search.toLowerCase();
      if (isManager && leave.employeeName?.toLowerCase().includes(s)) return true;
      if (leave.leaveType.toLowerCase().includes(s)) return true;
      return false;
    }) || [];

  const handleQuickAction = (id: number, status: "approved" | "rejected") => {
    setActioningId(id);
    updateLeave.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListLeavesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListBalancesQueryKey() });
          toast({
            title: status === "approved" ? "Leave granted" : "Leave rejected",
            description:
              status === "approved"
                ? "The leave request has been approved."
                : "The leave request has been rejected.",
          });
          setActioningId(null);
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to update the request. Please try again.",
            variant: "destructive",
          });
          setActioningId(null);
        },
      },
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leave Requests</h1>
          <p className="text-muted-foreground">Manage and track time off requests.</p>
        </div>
        <Link href="/leaves/new">
          <Button data-testid="button-new-request">
            <Plus className="mr-2 h-4 w-4" />
            New Request
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-lg border">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={isManager ? "Search employees or leave types..." : "Search leave types..."}
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {isManager && <TableHead>Employee</TableHead>}
              <TableHead>Type</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead className="text-right">Days</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {isManager && (
                    <TableCell>
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                  )}
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-8 ml-auto" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-8 w-24 ml-auto" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredLeaves.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={isManager ? 6 : 5}
                  className="h-32 text-center text-muted-foreground"
                >
                  No leave requests found.
                </TableCell>
              </TableRow>
            ) : (
              filteredLeaves.map((leave) => {
                const isPending = leave.status === "pending";
                const isActioning = actioningId === leave.id && updateLeave.isPending;

                return (
                  <TableRow key={leave.id} data-testid={`row-leave-${leave.id}`}>
                    {isManager && (
                      <TableCell className="font-medium">{leave.employeeName}</TableCell>
                    )}
                    <TableCell className="capitalize">{leave.leaveType}</TableCell>
                    <TableCell>
                      {format(new Date(leave.startDate), "MMM d, yyyy")} -{" "}
                      {format(new Date(leave.endDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="text-right font-medium">{leave.totalDays}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          leave.status === "approved"
                            ? "default"
                            : leave.status === "rejected"
                              ? "destructive"
                              : "secondary"
                        }
                        className="capitalize"
                        data-testid={`badge-status-${leave.id}`}
                      >
                        {leave.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        {/* Quick Grant/Reject for managers on pending requests */}
                        {isManager && isPending && (
                          <>
                            {isActioning ? (
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground mx-2" />
                            ) : (
                              <>
                                <AlertDialog>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <AlertDialogTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                          data-testid={`button-grant-${leave.id}`}
                                        >
                                          <CheckCircle2 className="h-4 w-4" />
                                        </Button>
                                      </AlertDialogTrigger>
                                    </TooltipTrigger>
                                    <TooltipContent>Grant leave</TooltipContent>
                                  </Tooltip>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Grant Leave Request</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Approve the{" "}
                                        <strong className="capitalize">{leave.leaveType}</strong>{" "}
                                        leave request from{" "}
                                        <strong>{leave.employeeName}</strong> for{" "}
                                        {leave.totalDays} day{leave.totalDays !== 1 ? "s" : ""} (
                                        {format(new Date(leave.startDate), "MMM d")} –{" "}
                                        {format(new Date(leave.endDate), "MMM d, yyyy")})?
                                        <br />
                                        <br />
                                        This will deduct the days from their leave balance.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleQuickAction(leave.id, "approved")}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                        data-testid={`button-confirm-grant-${leave.id}`}
                                      >
                                        Grant Leave
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>

                                <AlertDialog>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <AlertDialogTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                                          data-testid={`button-reject-${leave.id}`}
                                        >
                                          <XCircle className="h-4 w-4" />
                                        </Button>
                                      </AlertDialogTrigger>
                                    </TooltipTrigger>
                                    <TooltipContent>Reject request</TooltipContent>
                                  </Tooltip>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Reject Leave Request</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Reject the{" "}
                                        <strong className="capitalize">{leave.leaveType}</strong>{" "}
                                        leave request from{" "}
                                        <strong>{leave.employeeName}</strong> for{" "}
                                        {leave.totalDays} day{leave.totalDays !== 1 ? "s" : ""}?
                                        <br />
                                        <br />
                                        To add a comment, open the full request detail instead.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleQuickAction(leave.id, "rejected")}
                                        className="bg-rose-600 hover:bg-rose-700 text-white"
                                        data-testid={`button-confirm-reject-${leave.id}`}
                                      >
                                        Reject Request
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </>
                            )}
                          </>
                        )}

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link href={`/leaves/${leave.id}`}>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                data-testid={`button-view-${leave.id}`}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent>View details</TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
