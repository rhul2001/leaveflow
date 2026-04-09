import { useRoute } from "wouter";
import {
  useGetLeave,
  useUpdateLeave,
  useDeleteLeave,
  useGetMe,
  getGetLeaveQueryKey,
  getListLeavesQueryKey,
  getGetDashboardSummaryQueryKey,
  getListBalancesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle2, XCircle, Trash2, Loader2, CalendarDays, User, AlarmClock, MessageSquare } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";

export function LeaveDetail() {
  const [, params] = useRoute("/leaves/:id");
  const id = params ? parseInt(params.id, 10) : 0;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState("");

  const { data: user } = useGetMe();
  const { data: leave, isLoading } = useGetLeave(id, {
    query: { enabled: !!id, queryKey: getGetLeaveQueryKey(id) },
  });

  const updateLeave = useUpdateLeave();
  const deleteLeave = useDeleteLeave();

  const isManager = user?.role === "manager";

  const handleApprove = () => {
    updateLeave.mutate(
      { id, data: { status: "approved", managerComment: comment } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetLeaveQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListLeavesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListBalancesQueryKey() });
          toast({ title: "Approved", description: "Leave request has been approved." });
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to approve request.", variant: "destructive" });
        },
      },
    );
  };

  const handleReject = () => {
    updateLeave.mutate(
      { id, data: { status: "rejected", managerComment: comment } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetLeaveQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListLeavesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({ title: "Rejected", description: "Leave request has been rejected." });
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to reject request.", variant: "destructive" });
        },
      },
    );
  };

  const handleDelete = () => {
    deleteLeave.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListLeavesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({ title: "Cancelled", description: "Leave request has been cancelled." });
          setLocation("/leaves");
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to cancel request.", variant: "destructive" });
        },
      },
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-2xl">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!leave) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Leave request not found.</p>
        <Link href="/leaves"><Button variant="outline" className="mt-4">Back to Requests</Button></Link>
      </div>
    );
  }

  const statusColor = leave.status === "approved" ? "default" : leave.status === "rejected" ? "destructive" : "secondary";

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-2xl">
      <div className="flex items-center gap-4">
        <Link href="/leaves">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight capitalize">{leave.leaveType} Leave</h1>
          <p className="text-muted-foreground">Leave request #{leave.id}</p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Request Details</CardTitle>
          <Badge variant={statusColor} className="capitalize text-sm px-3 py-1" data-testid="status-badge">
            {leave.status}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          {isManager && (
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-md">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Employee</p>
                <p className="font-medium">{leave.employeeName || leave.employeeEmail}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <CalendarDays className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Start Date</p>
                <p className="font-medium">{format(new Date(leave.startDate), "MMMM d, yyyy")}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CalendarDays className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">End Date</p>
                <p className="font-medium">{format(new Date(leave.endDate), "MMMM d, yyyy")}</p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <AlarmClock className="h-4 w-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-xs text-muted-foreground">Duration</p>
              <p className="font-medium">{leave.totalDays} day{leave.totalDays !== 1 ? "s" : ""}</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground mb-1">Reason</p>
            <p className="text-sm bg-muted/40 rounded-md p-3">{leave.reason}</p>
          </div>

          {leave.managerComment && (
            <div className="flex items-start gap-3">
              <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Manager Comment</p>
                <p className="text-sm">{leave.managerComment}</p>
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">Submitted {format(new Date(leave.createdAt), "MMMM d, yyyy 'at' h:mm a")}</p>
        </CardContent>
      </Card>

      {isManager && leave.status === "pending" && (
        <Card>
          <CardHeader>
            <CardTitle>Manager Action</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="comment">Comment (optional)</Label>
              <Textarea
                id="comment"
                placeholder="Add a comment for the employee..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                data-testid="textarea-manager-comment"
              />
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleApprove}
                disabled={updateLeave.isPending}
                className="gap-2"
                data-testid="button-approve"
              >
                {updateLeave.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                Approve
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={updateLeave.isPending}
                className="gap-2"
                data-testid="button-reject"
              >
                {updateLeave.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                Reject
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!isManager && leave.status === "pending" && (
        <Button
          variant="destructive"
          onClick={handleDelete}
          disabled={deleteLeave.isPending}
          className="gap-2"
          data-testid="button-cancel-leave"
        >
          {deleteLeave.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          Cancel Request
        </Button>
      )}
    </div>
  );
}
