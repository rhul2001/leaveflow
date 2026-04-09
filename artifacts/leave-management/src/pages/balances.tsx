import { useListBalances, useGetMe, useListUsers, getListBalancesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { Wallet } from "lucide-react";

const LEAVE_COLORS: Record<string, string> = {
  vacation: "bg-blue-500",
  sick: "bg-rose-500",
  personal: "bg-purple-500",
  maternity: "bg-pink-500",
  paternity: "bg-indigo-500",
  unpaid: "bg-gray-500",
  other: "bg-amber-500",
};

export function Balances() {
  const { data: user } = useGetMe();
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const isManager = user?.role === "manager";

  const { data: users } = useListUsers({
    query: { enabled: isManager },
  });

  const params = selectedEmployee ? { employeeId: selectedEmployee } : {};
  const { data: balances, isLoading } = useListBalances(params, {
    query: { queryKey: getListBalancesQueryKey(params) },
  });

  const groupedByEmployee = balances?.reduce(
    (acc, b) => {
      const key = b.employeeId;
      if (!acc[key]) {
        acc[key] = { name: b.employeeName, balances: [] };
      }
      acc[key].balances.push(b);
      return acc;
    },
    {} as Record<string, { name: string | null; balances: typeof balances }>,
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leave Balances</h1>
          <p className="text-muted-foreground">Track remaining leave days for {new Date().getFullYear()}.</p>
        </div>
        {isManager && (
          <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
            <SelectTrigger className="w-[220px]" data-testid="select-employee">
              <SelectValue placeholder="All employees" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Employees</SelectItem>
              {users?.map((u) => (
                <SelectItem key={u.clerkId} value={u.clerkId}>
                  {u.firstName} {u.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
        </div>
      ) : !groupedByEmployee || Object.keys(groupedByEmployee).length === 0 ? (
        <div className="text-center py-16 border border-dashed rounded-xl text-muted-foreground">
          <Wallet className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p>No leave balance data available.</p>
        </div>
      ) : (
        Object.entries(groupedByEmployee).map(([empId, { name, balances: empBalances }]) => (
          <div key={empId} className="space-y-3">
            {isManager && (
              <h2 className="text-lg font-semibold text-foreground">
                {name || empId}
              </h2>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {empBalances?.map((balance) => {
                const pct = balance.totalDays > 0 ? Math.round((balance.usedDays / balance.totalDays) * 100) : 0;
                const remainPct = 100 - pct;
                const color = LEAVE_COLORS[balance.leaveType] || "bg-gray-500";
                return (
                  <Card key={balance.id} data-testid={`card-balance-${balance.leaveType}`}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium capitalize flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                        {balance.leaveType} Leave
                      </CardTitle>
                      <CardDescription className="text-2xl font-bold text-foreground">
                        {balance.remainingDays}
                        <span className="text-sm font-normal text-muted-foreground"> / {balance.totalDays} days left</span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Progress value={remainPct} className="h-2" />
                      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                        <span>{balance.usedDays} used</span>
                        <span>{balance.remainingDays} remaining</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
