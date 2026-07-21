import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Loader2, Building2, Trash2 } from 'lucide-react';
import dayjs from 'dayjs';
import axios from 'axios';

import { logger } from '@lark-apaas/client-toolkit/logger';

import { building } from '@/api';
import {
  getAuthorizations,
  createAuthorization,
  deleteAuthorization,
  updatePush,
} from '@/api/authorization';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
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
} from '@/components/ui/alert-dialog';
import { UserSelect } from '@/components/business-ui/user-select';
import { UserDisplay } from '@/components/business-ui/user-display';
import type {
  AuthorizationItem,
  BuildingOption,
} from '@shared/api.interface';

const AuthorizationPage = () => {
  const [buildings, setBuildings] = useState<BuildingOption[]>([]);
  const [items, setItems] = useState<AuthorizationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [selectedBuilding, setSelectedBuilding] = useState<string>('');
  const [selectedManager, setSelectedManager] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    try {
      const res = await getAuthorizations();
      setItems(res.items ?? []);
    } catch (err) {
      logger.error(`load authorization list failed: ${String(err)}`);
      toast.error('Failed to load authorization list');
    }
  }, []);

  const loadBuildings = useCallback(async () => {
    try {
      const res = await building.getAllBuildings();
      setBuildings(res.items ?? []);
    } catch (err) {
      logger.error(`load building list failed: ${String(err)}`);
      toast.error('Failed to load building list');
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([loadBuildings(), loadList()]);
      setLoading(false);
    };
    void init();
  }, [loadBuildings, loadList]);

  const handleSubmit = async () => {
    if (!selectedBuilding) {
      toast.error('Please select a building');
      return;
    }
    if (!selectedManager) {
      toast.error('Please select a manager');
      return;
    }
    setSubmitting(true);
    try {
      await createAuthorization({
        buildingId: selectedBuilding,
        managerUserId: selectedManager,
      });
      toast.success('Authorized successfully');
      setSelectedBuilding('');
      setSelectedManager(null);
      await loadList();
    } catch (err) {
      let message = 'Authorization failed';
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        if (data?.message) {
          message = data.message;
        }
      }
      logger.error(`create authorization failed: ${String(err)}`);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePush = async (item: AuthorizationItem) => {
    const next = !item.pushEnabled;
    setItems((prev) =>
      prev.map((it) =>
        it.id === item.id ? { ...it, pushEnabled: next } : it,
      ),
    );
    try {
      await updatePush(item.id, { pushEnabled: next });
      toast.success(next ? 'Push enabled' : 'Push disabled');
    } catch (err) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id ? { ...it, pushEnabled: item.pushEnabled } : it,
        ),
      );
      logger.error(`update push failed: ${String(err)}`);
      toast.error('Failed to update push');
    }
  };

  const handleDelete = async (item: AuthorizationItem) => {
    try {
      await deleteAuthorization(item.id);
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      toast.success('Authorization revoked');
    } catch (err) {
      logger.error(`revoke authorization failed: ${String(err)}`);
      toast.error('Failed to revoke authorization');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-md px-4 py-5">
        <header className="mb-4">
          <h1 className="text-xl font-bold text-foreground">Building Authorization</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Authorize building managers and configure alarm push
          </p>
        </header>

        {/* Authorization form */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Select building
              </label>
              <Select
                value={selectedBuilding}
                onValueChange={setSelectedBuilding}
              >
                <SelectTrigger className="w-full rounded-lg">
                  <SelectValue placeholder="Select a building" />
                </SelectTrigger>
                <SelectContent>
                  {buildings.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Manager
              </label>
              <UserSelect
                value={selectedManager}
                onChange={setSelectedManager}
                placeholder="Select a manager"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full rounded-lg bg-primary py-3 text-primary-foreground hover:bg-primary/90"
            >
              {submitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Authorize
            </Button>
          </div>
        </div>

        {/* Authorization list */}
        <div className="mt-5">
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">
            Authorized list
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Loading...
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-12 text-center">
              <Building2 className="mb-3 h-10 w-10 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">No authorization records</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-border bg-card p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate font-medium text-foreground">
                          {item.buildingName || 'Unknown building'}
                        </span>
                      </div>
                      <div className="mt-2">
                        <UserDisplay
                          value={[item.managerUserId]}
                          size="small"
                        />
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Authorized on {dayjs(item.authorizedAt).format('YYYY-MM-DD HH:mm')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={item.pushEnabled}
                        onCheckedChange={() => handleTogglePush(item)}
                      />
                      <span className="text-sm text-foreground">Alarm push</span>
                    </div>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-lg text-[hsl(8_80%_55%)] hover:text-[hsl(8_80%_55%)]"
                        >
                          <Trash2 className="mr-1 h-4 w-4" />
                          Revoke
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Revoke authorization?</AlertDialogTitle>
                          <AlertDialogDescription>
                            After revoking, this manager will no longer receive alarm push for this building.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(item)}
                          >
                            Confirm
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthorizationPage;
