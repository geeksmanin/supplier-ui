import React from 'react';
import { styles } from './OrganisationList.desktop.styles';
import { DataTable } from '@geeksman/core-ui';
import { OrganisationRewardsTab } from './OrganisationRewardsTab';
import { Plus, RefreshCw } from 'lucide-react';
import type { OrganisationListProps } from './OrganisationList.types';

export const Organisation360SubTables: React.FC<any> = (props) => {
  const {
    activeTab, selectedOrg, filterBySearch,
    subscriptionsMap, productsSearch, setProductsSearch, productsPageSize, setProductsPageSize, productsPage, setProductsPage, productsColumns,
    setSelectedProductOrgId, setEditingProductId, setShowAssignProductDrawer,
    leadsMap, leadsSearch, setLeadsSearch, leadsPageSize, setLeadsPageSize, leadsPage, setLeadsPage, leadsColumns,
    agenciesMap, agenciesSearch, setAgenciesSearch, agenciesPageSize, setAgenciesPageSize, agenciesPage, setAgenciesPage, agenciesColumns,
    salesOrders, salesOrdersSearch, setSalesOrdersSearch, salesOrdersPageSize, setSalesOrdersPageSize, salesOrdersPage, setSalesOrdersPage, salesOrdersColumns, salesOrdersLoading, fetchSalesOrders,
    salesChallans, salesChallansSearch, setSalesChallansSearch, salesChallansPageSize, setSalesChallansPageSize, salesChallansPage, setSalesChallansPage, salesChallansColumns, salesChallansLoading,
    salesInvoices, salesInvoicesSearch, setSalesInvoicesSearch, salesInvoicesPageSize, setSalesInvoicesPageSize, salesInvoicesPage, setSalesInvoicesPage, salesInvoicesColumns, salesInvoicesLoading, fetchSalesInvoices,
    ledgerLines, ledgerSearch, setLedgerSearch, ledgerPageSize, setLedgerPageSize, ledgerPage, setLedgerPage, ledgerColumns, ledgerLoading, fetchLedgerLines,
    stockLedgerEntries, stockLedgerSearch, setStockLedgerSearch, stockLedgerPageSize, setStockLedgerPageSize, stockLedgerPage, setStockLedgerPage, stockLedgerColumns, stockLedgerLoading, fetchStockLedger,
  } = props;

  return (
    <>
              {activeTab === 'products' && (
                <div style={styles.flexColGap15} className="fade-in">
                  <div style={styles.tableCard}>
                    <div style={styles.innerPadBox}>
                      <DataTable
                      onRowClick={() => {}}
                        columns={productsColumns}
                        data={productsMap[selectedOrg.id] || []}
                        searchVal={productsSearch}
                        setSearchVal={setProductsSearch}
                        pageSize={productsPageSize}
                        setPageSize={setProductsPageSize}
                        currentPage={productsPage}
                        setCurrentPage={setProductsPage}
                        totalItems={(productsMap[selectedOrg.id] || []).length}
                        onExportAll={() => productsMap[selectedOrg.id] || []}
                        loading={loading}
                        onRowClick={(row) => {
                          if (row?.id) window.location.hash = `/subscriptions/${row.id}/edit`;
                        }}
                        onRefresh={() => {
                          fetchData();
                          if (selectedOrg?.id && fetchOrgSubscriptions) {
                            fetchOrgSubscriptions(selectedOrg.id);
                          }
                        }}
                        actionButton={
                          <button
                            onClick={() => {
                              window.location.hash = `/subscriptions/new?customerId=${selectedOrg.id}&customerName=${encodeURIComponent(selectedOrg.name || '')}`;
                            }}
                            style={styles.tabActionBtn}
                          >
                            <Plus size={16} /> Assign Product
                          </button>
                        }
                      />
                    </div>
                  </div>

                </div>
              )}

              {/* REWARD POINTS TAB */}
              {activeTab === 'rewards' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <OrganisationRewardsTab
                      organisationId={selectedOrg.id}
                      organisationName={selectedOrg.name}
                    />
                  </div>
                </div>
              )}

              {/* LEADS TAB */}
              {activeTab === 'leads' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      onRowClick={() => {}}
                      columns={leadsColumns}
                      data={leadsMap[selectedOrg.id] || []}
                      searchVal={leadsSearch}
                      setSearchVal={setLeadsSearch}
                      pageSize={leadsPageSize}
                      setPageSize={setLeadsPageSize}
                      currentPage={leadsPage}
                      setCurrentPage={setLeadsPage}
                      totalItems={(leadsMap[selectedOrg.id] || []).length}
                      onExportAll={() => leadsMap[selectedOrg.id] || []}
                      loading={loading}
                      onRefresh={fetchData}
                    />
                  </div>
                </div>
              )}

              {/* COMPANY / AGENCY TAB */}
              {activeTab === 'agencies' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      onRowClick={() => {}}
                      columns={agenciesColumns}
                      data={agenciesMap[selectedOrg.id] || []}
                      searchVal={agenciesSearch}
                      setSearchVal={setAgenciesSearch}
                      pageSize={agenciesPageSize}
                      setPageSize={setAgenciesPageSize}
                      currentPage={agenciesPage}
                      setCurrentPage={setAgenciesPage}
                      totalItems={(agenciesMap[selectedOrg.id] || []).length}
                      onExportAll={() => agenciesMap[selectedOrg.id] || []}
                      loading={loading}
                      onRefresh={fetchData}
                    />
                  </div>
                </div>
              )}

              {/* SALES ORDERS TAB */}
              {activeTab === 'sales_orders' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      onRowClick={() => {}}
                      columns={salesOrdersColumns}
                      data={salesOrders}
                      searchVal={salesOrdersSearch}
                      setSearchVal={setSalesOrdersSearch}
                      pageSize={salesOrdersPageSize}
                      setPageSize={setSalesOrdersPageSize}
                      currentPage={salesOrdersPage}
                      setCurrentPage={setSalesOrdersPage}
                      totalItems={salesOrders.length}
                      onExportAll={() => salesOrders}
                      loading={salesOrdersLoading}
                      onRefresh={fetchSalesOrders}
                      onRowClick={(row) => onNavigate?.(`/sales-orders/${row.id}`)}
                      actionButton={
                        <MaxxSyncButton
                          accountId={selectedOrg?.internal_code || selectedOrg?.code || selectedOrg?.id}
                          onSyncTriggered={fetchSalesOrders}
                        />
                      }
                    />
                  </div>
                </div>
              )}

              {/* SALES CHALLANS TAB */}
              {activeTab === 'sales_challans' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      onRowClick={() => {}}
                      columns={salesChallansColumns}
                      data={salesChallans}
                      searchVal={salesChallansSearch}
                      setSearchVal={setSalesChallansSearch}
                      pageSize={salesChallansPageSize}
                      setPageSize={setSalesChallansPageSize}
                      currentPage={salesChallansPage}
                      setCurrentPage={setSalesChallansPage}
                      totalItems={salesChallans.length}
                      onExportAll={() => salesChallans}
                      loading={salesChallansLoading}
                      onRefresh={fetchSalesChallans}
                    />
                  </div>
                </div>
              )}

              {/* SALES INVOICES TAB */}
              {activeTab === 'sales_invoices' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      onRowClick={() => {}}
                      columns={salesInvoicesColumns}
                      data={salesInvoices}
                      searchVal={salesInvoicesSearch}
                      setSearchVal={setSalesInvoicesSearch}
                      pageSize={salesInvoicesPageSize}
                      setPageSize={setSalesInvoicesPageSize}
                      currentPage={salesInvoicesPage}
                      setCurrentPage={setSalesInvoicesPage}
                      totalItems={salesInvoices.length}
                      onExportAll={() => salesInvoices}
                      loading={salesInvoicesLoading}
                      onRefresh={fetchSalesInvoices}
                    />
                  </div>
                </div>
              )}

              {/* PARTY LEDGER TAB */}
              {activeTab === 'party_ledger' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      onRowClick={() => {}}
                      columns={ledgerColumns}
                      data={ledgerLines}
                      searchVal={ledgerSearch}
                      setSearchVal={setLedgerSearch}
                      pageSize={ledgerPageSize}
                      setPageSize={setLedgerPageSize}
                      currentPage={ledgerPage}
                      setCurrentPage={setLedgerPage}
                      totalItems={ledgerLines.length}
                      onExportAll={() => ledgerLines}
                      loading={ledgerLoading}
                      onRefresh={fetchLedgerLines}
                    />
                  </div>
                </div>
              )}

              {/* STOCK / CONTAINER LEDGER TAB */}
              {activeTab === 'stock_ledger' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    {/* Summary KPI Cards */}
                    <div style={styles.kpiGrid4Col}>
                      <div style={styles.kpiBoxGray}>
                        <div style={styles.kpiLabelGray}>OPENING HOLDING</div>
                        <div style={styles.kpiValDark}>
                          {stockLedgerSummary?.opening_balance_qty || 0} <span style={styles.kpiUnitText}>Containers</span>
                        </div>
                      </div>
                      <div style={styles.kpiBoxRed}>
                        <div style={styles.kpiLabelRed}>TOTAL ISSUED (DR)</div>
                        <div style={styles.kpiValRed}>
                          +{stockLedgerSummary?.total_debit_qty || 0}
                        </div>
                      </div>
                      <div style={styles.kpiBoxGreen}>
                        <div style={styles.kpiLabelGreen}>TOTAL RETURNED (CR)</div>
                        <div style={styles.kpiValGreen}>
                          -{stockLedgerSummary?.total_credit_qty || 0}
                        </div>
                      </div>
                      <div style={styles.kpiBoxBlue}>
                        <div style={styles.kpiLabelBlue}>NET HOLDING BALANCE</div>
                        <div style={styles.kpiValBlue}>
                          {stockLedgerSummary?.closing_balance_qty || 0} <span style={styles.kpiUnitText}>Containers</span>
                        </div>
                      </div>
                    </div>

                    <DataTable
                      onRowClick={() => {}}
                      columns={stockLedgerColumns}
                      data={stockLedgerEntries}
                      searchVal={stockLedgerSearch}
                      setSearchVal={setStockLedgerSearch}
                      pageSize={stockLedgerPageSize}
                      setPageSize={setStockLedgerPageSize}
                      currentPage={stockLedgerPage}
                      setCurrentPage={setStockLedgerPage}
                      totalItems={stockLedgerEntries.length}
                      onExportAll={() => stockLedgerEntries}
                      loading={stockLedgerLoading}
                      onRefresh={fetchStockLedger}
                    />
                  </div>
                </div>
              )}

              {/* UPDATES TAB */}
    </>
  );
};
