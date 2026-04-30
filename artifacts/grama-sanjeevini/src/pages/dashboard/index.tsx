import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  LogOut,
  Plus,
  Pill,
  AlertTriangle,
  Edit,
  Trash2,
  Package,
  Calendar,
  Tag,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  useGetPharmacyInventory,
  useUpdateInventoryItem,
  useDeleteInventoryItem,
  useAddInventoryItem,
  useListMedicines,
  useListExpiringStock,
  getGetPharmacyInventoryQueryKey,
  getListExpiringStockQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import type { InventoryItem } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";

export default function Dashboard() {
  const { session, logout } = useSession();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!session) navigate("/dashboard/login");
  }, [session, navigate]);

  const pharmacyId = session?.pharmacyId ?? 0;

  const { data: inventory, isLoading } = useGetPharmacyInventory(pharmacyId, {
    query: {
      enabled: !!session,
      queryKey: getGetPharmacyInventoryQueryKey(pharmacyId),
    },
  });

  const { data: expiring } = useListExpiringStock(
    { pharmacyId, daysAhead: 60 },
    {
      query: {
        enabled: !!session,
        queryKey: getListExpiringStockQueryKey({ pharmacyId, daysAhead: 60 }),
      },
    },
  );

  const { data: medicines } = useListMedicines();

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: getGetPharmacyInventoryQueryKey(pharmacyId),
    });
    queryClient.invalidateQueries({
      queryKey: getListExpiringStockQueryKey({ pharmacyId, daysAhead: 60 }),
    });
    queryClient.invalidateQueries({
      queryKey: getGetDashboardSummaryQueryKey(),
    });
  };

  const updateMutation = useUpdateInventoryItem({
    mutation: {
      onSuccess: () => {
        toast({ title: "Inventory updated" });
        invalidate();
        setEditingItem(null);
      },
      onError: () => {
        toast({ title: "Update failed", variant: "destructive" });
      },
    },
  });

  const deleteMutation = useDeleteInventoryItem({
    mutation: {
      onSuccess: () => {
        toast({ title: "Item removed" });
        invalidate();
      },
      onError: () => {
        toast({ title: "Delete failed", variant: "destructive" });
      },
    },
  });

  const addMutation = useAddInventoryItem({
    mutation: {
      onSuccess: () => {
        toast({ title: "Medicine added" });
        invalidate();
        setAddOpen(false);
      },
      onError: () => {
        toast({ title: "Add failed", variant: "destructive" });
      },
    },
  });

  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [editStock, setEditStock] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editExpiry, setEditExpiry] = useState("");
  const [editBatch, setEditBatch] = useState("");

  const [addOpen, setAddOpen] = useState(false);
  const [addMedicineId, setAddMedicineId] = useState("");
  const [addStock, setAddStock] = useState("");
  const [addPrice, setAddPrice] = useState("");
  const [addExpiry, setAddExpiry] = useState("");
  const [addBatch, setAddBatch] = useState("");

  function openEdit(item: InventoryItem) {
    setEditingItem(item);
    setEditStock(String(item.stock));
    setEditPrice(String(item.priceRupees));
    setEditExpiry(item.expiryDate);
    setEditBatch(item.batchNumber);
  }

  function saveEdit() {
    if (!editingItem) return;
    updateMutation.mutate({
      id: editingItem.id,
      data: {
        stock: Number(editStock),
        priceRupees: Number(editPrice),
        expiryDate: editExpiry,
        batchNumber: editBatch,
      },
    });
  }

  function saveAdd() {
    if (!addMedicineId || !addStock || !addPrice || !addExpiry || !addBatch)
      return;
    addMutation.mutate({
      id: pharmacyId,
      data: {
        medicineId: Number(addMedicineId),
        stock: Number(addStock),
        priceRupees: Number(addPrice),
        expiryDate: addExpiry,
        batchNumber: addBatch,
      },
    });
    setAddMedicineId("");
    setAddStock("");
    setAddPrice("");
    setAddExpiry("");
    setAddBatch("");
  }

  if (!session) return null;

  const stockBadge = (stock: number) => {
    if (stock === 0)
      return (
        <Badge variant="destructive" data-testid="badge-out">
          Out
        </Badge>
      );
    if (stock <= 20)
      return (
        <Badge className="bg-amber-500/15 text-amber-700 border-amber-500/30 hover:bg-amber-500/20 border">
          Low ({stock})
        </Badge>
      );
    return (
      <Badge className="bg-emerald-500/15 text-emerald-700 border-emerald-500/30 hover:bg-emerald-500/20 border">
        {stock}
      </Badge>
    );
  };

  const availableMedicines = (medicines ?? []).filter(
    (m) => !inventory?.some((i) => i.medicineId === m.id),
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold font-serif text-primary">
              {session.pharmacyName}
            </h1>
            <p className="text-muted-foreground text-sm">
              Welcome back, {session.name}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setAddOpen(true)}
            data-testid="btn-add-medicine"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Medicine
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              logout();
              navigate("/");
            }}
            data-testid="btn-logout"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5 flex items-center gap-4">
            <Package className="h-10 w-10 text-primary" />
            <div>
              <div className="text-sm text-muted-foreground">Items in stock</div>
              <div className="text-2xl font-bold text-primary">
                {inventory?.length ?? 0}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-secondary/20 bg-secondary/5">
          <CardContent className="p-5 flex items-center gap-4">
            <Pill className="h-10 w-10 text-secondary" />
            <div>
              <div className="text-sm text-muted-foreground">Total units</div>
              <div className="text-2xl font-bold text-secondary">
                {inventory?.reduce((s, i) => s + i.stock, 0) ?? 0}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-amber-500/30 bg-amber-50 dark:bg-amber-950/20">
          <CardContent className="p-5 flex items-center gap-4">
            <AlertTriangle className="h-10 w-10 text-amber-600" />
            <div>
              <div className="text-sm text-muted-foreground">Expiring soon</div>
              <div className="text-2xl font-bold text-amber-700">
                {expiring?.length ?? 0}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {expiring && expiring.length > 0 && (
        <Card className="mb-8 border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-serif text-amber-700">
              <AlertTriangle className="h-5 w-5" />
              Expiring soon — apply suggested discounts
            </CardTitle>
            <CardDescription>
              These items expire within 60 days. Apply a discount to clear stock
              quickly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {expiring.slice(0, 6).map((item) => (
                <div
                  key={item.inventoryId}
                  className="rounded-lg border border-amber-300/60 bg-card p-3"
                >
                  <div className="font-semibold truncate">
                    {item.medicine.name}
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    {item.daysToExpiry} days left • {item.stock} units
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground line-through">
                      ₹{item.priceRupees}
                    </span>
                    <span className="font-bold text-secondary">
                      ₹
                      {(
                        item.priceRupees *
                        (1 - item.suggestedDiscountPercent / 100)
                      ).toFixed(2)}
                    </span>
                    <Badge className="bg-secondary/15 text-secondary border-secondary/30 border">
                      -{item.suggestedDiscountPercent}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-primary">
            Inventory
          </CardTitle>
          <CardDescription>
            Manage stock, prices, and expiry dates for every medicine in your
            shop.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : inventory && inventory.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medicine</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Price (₹)</TableHead>
                    <TableHead>Expiry</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventory.map((item) => (
                    <TableRow
                      key={item.id}
                      data-testid={`row-inventory-${item.id}`}
                    >
                      <TableCell className="font-medium">
                        <div>{item.medicine?.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.medicine?.genericName}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {item.medicine?.category}
                      </TableCell>
                      <TableCell>{stockBadge(item.stock)}</TableCell>
                      <TableCell>₹{item.priceRupees}</TableCell>
                      <TableCell className="text-sm">
                        {new Date(item.expiryDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {item.batchNumber}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEdit(item)}
                            data-testid={`btn-edit-${item.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() =>
                              deleteMutation.mutate({ id: item.id })
                            }
                            data-testid={`btn-delete-${item.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="py-12 text-center text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p>No medicines in your inventory yet.</p>
              <Button
                className="mt-4"
                onClick={() => setAddOpen(true)}
                data-testid="btn-add-first"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add your first medicine
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={!!editingItem}
        onOpenChange={(o) => !o && setEditingItem(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {editingItem?.medicine?.name}</DialogTitle>
            <DialogDescription>
              Update the stock, price, expiry, or batch number.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div>
              <Label htmlFor="edit-stock">
                <Package className="inline h-4 w-4 mr-1" /> Stock
              </Label>
              <Input
                id="edit-stock"
                type="number"
                min={0}
                value={editStock}
                onChange={(e) => setEditStock(e.target.value)}
                data-testid="input-edit-stock"
              />
            </div>
            <div>
              <Label htmlFor="edit-price">Price (₹)</Label>
              <Input
                id="edit-price"
                type="number"
                step="0.01"
                min={0}
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                data-testid="input-edit-price"
              />
            </div>
            <div>
              <Label htmlFor="edit-expiry">
                <Calendar className="inline h-4 w-4 mr-1" /> Expiry
              </Label>
              <Input
                id="edit-expiry"
                type="date"
                value={editExpiry}
                onChange={(e) => setEditExpiry(e.target.value)}
                data-testid="input-edit-expiry"
              />
            </div>
            <div>
              <Label htmlFor="edit-batch">
                <Tag className="inline h-4 w-4 mr-1" /> Batch
              </Label>
              <Input
                id="edit-batch"
                value={editBatch}
                onChange={(e) => setEditBatch(e.target.value)}
                data-testid="input-edit-batch"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingItem(null)}>
              Cancel
            </Button>
            <Button
              onClick={saveEdit}
              disabled={updateMutation.isPending}
              data-testid="btn-save-edit"
            >
              {updateMutation.isPending ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a medicine to your inventory</DialogTitle>
            <DialogDescription>
              Pick a medicine from the network catalog and enter your stock
              details.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Medicine</Label>
              <Select value={addMedicineId} onValueChange={setAddMedicineId}>
                <SelectTrigger data-testid="select-add-medicine">
                  <SelectValue placeholder="Select a medicine" />
                </SelectTrigger>
                <SelectContent>
                  {availableMedicines.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-muted-foreground">
                      All medicines already in your inventory.
                    </div>
                  ) : (
                    availableMedicines.map((m) => (
                      <SelectItem key={m.id} value={String(m.id)}>
                        {m.name} — {m.category}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="add-stock">Stock</Label>
                <Input
                  id="add-stock"
                  type="number"
                  min={0}
                  value={addStock}
                  onChange={(e) => setAddStock(e.target.value)}
                  data-testid="input-add-stock"
                />
              </div>
              <div>
                <Label htmlFor="add-price">Price (₹)</Label>
                <Input
                  id="add-price"
                  type="number"
                  step="0.01"
                  min={0}
                  value={addPrice}
                  onChange={(e) => setAddPrice(e.target.value)}
                  data-testid="input-add-price"
                />
              </div>
              <div>
                <Label htmlFor="add-expiry">Expiry</Label>
                <Input
                  id="add-expiry"
                  type="date"
                  value={addExpiry}
                  onChange={(e) => setAddExpiry(e.target.value)}
                  data-testid="input-add-expiry"
                />
              </div>
              <div>
                <Label htmlFor="add-batch">Batch</Label>
                <Input
                  id="add-batch"
                  value={addBatch}
                  onChange={(e) => setAddBatch(e.target.value)}
                  data-testid="input-add-batch"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={saveAdd}
              disabled={
                addMutation.isPending ||
                !addMedicineId ||
                !addStock ||
                !addPrice ||
                !addExpiry ||
                !addBatch
              }
              data-testid="btn-save-add"
            >
              {addMutation.isPending ? "Adding..." : "Add medicine"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
